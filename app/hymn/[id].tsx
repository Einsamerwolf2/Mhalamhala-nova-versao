import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import * as Clipboard from 'expo-clipboard'
import { useEffect, useMemo, useState } from 'react'
import { Image, Modal, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ChordLyrics } from '../../src/components/ChordLyrics'
import { GuitarChordDiagram } from '../../src/components/GuitarChordDiagram'
import { HymnFooter } from '../../src/components/HymnFooter'
import { KeyboardNoteDiagram } from '../../src/components/KeyboardNoteDiagram'
import { LyricSelection } from '../../src/components/LyricSelection'
import { displayChord, parseChordLine, resolveStanzaChords, type ChordMode } from '../../src/lib/chords'
import { hymnById, neighbours } from '../../src/lib/catalogue'
import { isDesktop } from '../../src/lib/desktop'
import { LANGUAGE_LABEL } from '../../src/lib/language'
import { lyricBlocks } from '../../src/lib/lyricBlocks'
import { highlightColors, selectedBlockText, type HighlightColor } from '../../src/lib/lyricHighlights'
import { lyricShareMessage } from '../../src/lib/lyricSelection'
import { useStore } from '../../src/lib/store'

function Btn({ label, onPress, selected, a11y }: { label: string; onPress: () => void; selected?: boolean; a11y?: string }) {
  const { colors } = useStore()
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y ?? label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.btn, { borderColor: colors.border, backgroundColor: selected ? colors.primary : colors.surface }]}
    >
      <Text style={{ color: selected ? '#fff' : colors.text, fontSize: 16 }}>{label}</Text>
    </Pressable>
  )
}

export default function HymnScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const hymn = hymnById(String(id))
  const router = useRouter()
  const { colors, favorites, toggleFavorite, settings, userChords, recordRecent, lyricHighlights, markLyrics } = useStore()
  const insets = useSafeAreaInsets()
  const [tab, setTab] = useState<'lyrics' | 'music'>('lyrics')
  const [semitones, setSemitones] = useState(0)
  const [flats, setFlats] = useState(false)
  const [showChords, setShowChords] = useState(settings.showChords)
  const [mode, setMode] = useState<ChordMode>(settings.chordMode)
  const [showTranslationInfo, setShowTranslationInfo] = useState(false)
  const [selected, setSelected] = useState<string[]>([])
  const [partial, setPartial] = useState(false)
  const [actionMessage, setActionMessage] = useState('')
  const [screenId, setScreenId] = useState(id)

  if (screenId !== id) {
    setScreenId(id)
    setTab('lyrics')
    setSemitones(0)
    setShowTranslationInfo(false)
    setSelected([])
    setPartial(false)
    setActionMessage('')
  }

  useEffect(() => {
    if (hymn) recordRecent(hymn.id)
  }, [hymn, recordRecent])

  const stanzas = useMemo(
    () => hymn?.stanzas.map((s) => ({ ...s, chorded: resolveStanzaChords(s, userChords[hymn.id]?.[String(s.number)]) })) ?? [],
    [hymn, userChords],
  )
  const chords = useMemo(() => {
    const set = new Set<string>()
    stanzas.forEach((s) =>
      s.chorded?.split('\n').forEach((l) => parseChordLine(l).forEach((seg) => seg.chord && set.add(seg.chord))),
    )
    return [...set]
  }, [stanzas])
  const blocks = useMemo(() => stanzas.flatMap((s, stanzaIndex) =>
    lyricBlocks(hymn?.id ?? '', s).map((block, index) => ({ ...block, key: `${stanzaIndex}:${index}` })),
  ), [hymn, stanzas])

  if (!hymn) return <Text style={{ color: colors.text, padding: 16 }}>Cântico não encontrado.</Text>

  const fav = favorites.includes(hymn.id)
  const hasChords = chords.length > 0
  const pref = semitones === 0 ? undefined : flats
  const shown = (c: string) => displayChord(c, semitones, pref, mode)
  const diagramChords = [...new Set(chords.map(shown))]
  const m = hymn.music
  const currentKey = m?.key ? shown(m.key) : undefined
  const { prev, next } = neighbours(hymn.id)
  const go = (target: typeof prev) => {
    if (target) router.replace({ pathname: '/hymn/[id]', params: { id: target.id } })
  }
  const meta = [hymn.language && LANGUAGE_LABEL[hymn.language], hymn.section].filter(Boolean).join(' · ')
  const chosenBlocks = blocks.filter((block) => selected.includes(block.key))
  const selectedText = selectedBlockText(blocks, selected)
  const toggleBlock = (key: string) => {
    setSelected((current) => current.includes(key) ? current.filter((value) => value !== key) : [...current, key])
    setActionMessage('')
  }
  const mark = async (color: HighlightColor | null) => {
    try {
      await markLyrics(hymn.id, chosenBlocks, color)
      setActionMessage(color === null ? 'Marcações removidas.' : 'Marcações guardadas.')
    } catch (error) {
      setActionMessage(error instanceof Error ? `Não foi possível guardar a marcação: ${error.message}` : 'Não foi possível guardar a marcação.')
    }
  }
  const copy = async () => {
    try {
      const copied = await Clipboard.setStringAsync(selectedText)
      setActionMessage(copied ? 'Trecho copiado.' : 'Não foi possível copiar o trecho.')
    } catch (error) {
      setActionMessage(error instanceof Error ? `Não foi possível copiar: ${error.message}` : 'Não foi possível copiar o trecho.')
    }
  }
  const share = async () => {
    try {
      await Share.share({ message: lyricShareMessage(selectedText) })
      setActionMessage('')
    } catch (error) {
      setActionMessage(error instanceof Error ? `Não foi possível partilhar: ${error.message}` : 'Não foi possível partilhar o trecho.')
    }
  }

  return (
    <View style={{ flex: 1 }}>
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48, maxWidth: 800, width: '100%', alignSelf: 'center' }}>
      <Stack.Screen
        options={{
          title: `${hymn.number}`,
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={fav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
              onPress={() => toggleFavorite(hymn.id)}
              style={styles.fav}
            >
              <Text style={{ fontSize: 26, color: fav ? colors.accent : colors.muted }}>{fav ? '★' : '☆'}</Text>
            </Pressable>
          ),
        }}
      />
      <Text style={{ color: colors.text, fontSize: 24, fontWeight: '600', textAlign: 'center' }}>{hymn.title}</Text>
      {hymn.author ? <Text style={{ color: colors.muted, textAlign: 'center' }}>{hymn.author}</Text> : null}
      {meta ? <Text style={{ color: colors.muted, fontSize: 13, textAlign: 'center' }}>{meta}</Text> : null}

      <View style={styles.tabs}>
        <Btn label="Letra" selected={tab === 'lyrics'} onPress={() => setTab('lyrics')} />
        <Btn label="Música" selected={tab === 'music'} onPress={() => { setTab('music'); setSelected([]) }} />
        {tab === 'lyrics' && (hymn.language === 'ts' || hymn.language === 'en') && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tradução para português"
            accessibilityState={{ expanded: showTranslationInfo }}
            onPress={() => setShowTranslationInfo((v) => !v)}
            style={styles.translation}
          >
            <Image source={require('../../assets/translation.png')} style={{ width: 28, height: 28 }} />
          </Pressable>
        )}
      </View>
      {tab === 'lyrics' && showTranslationInfo && (
        <Text style={{ color: colors.muted, textAlign: 'right', marginTop: 8 }}>
          Tradução ainda não disponível. Será adicionada numa versão futura.
        </Text>
      )}

      {hasChords && (
        <View style={[styles.panel, { borderColor: colors.border, backgroundColor: colors.surface }]}>
          <Text style={{ color: colors.text }}>
            Tom: {m?.key ?? '—'}{semitones !== 0 && currentKey ? ` → ${currentKey}` : ''}
          </Text>
          <View style={styles.row}>
            <Btn label="−" a11y="Descer meio tom" onPress={() => setSemitones((s) => s - 1)} />
            <Btn label="+" a11y="Subir meio tom" onPress={() => setSemitones((s) => s + 1)} />
            <Btn label="Original" onPress={() => setSemitones(0)} />
            <Btn label={flats ? 'b' : '#'} a11y="Alternar bemóis e sustenidos" onPress={() => setFlats((f) => !f)} />
            <Btn label="Acordes" selected={showChords} onPress={() => setShowChords((v) => !v)} />
            <Btn
              label={mode === 'simple' ? 'Simplificado' : 'Completo'}
              a11y="Alternar entre cifras simplificadas e completas"
              onPress={() => setMode((x) => (x === 'simple' ? 'full' : 'simple'))}
            />
          </View>
          <Text style={{ color: colors.muted, fontSize: 12 }}>
            {semitones > 0 ? `+${semitones}` : semitones} semitons
          </Text>
        </View>
      )}

      {tab === 'lyrics' ? (
        <View style={{ marginTop: 12 }}>
          <Text style={{ color: colors.muted, textAlign: 'center', marginBottom: 8, fontSize: 13 }}>Toca nas estrofes para selecionar ou marcar.</Text>
          {stanzas.map((s, stanzaIndex) => (
            <View key={`${s.number}-${stanzaIndex}`} style={styles.stanza}>
              {!s.isRefrain && <Text style={{ color: colors.muted, fontWeight: '700', textAlign: 'center' }}>{s.number}.</Text>}
              {lyricBlocks(hymn.id, s).map((block, index) => {
                const key = `${stanzaIndex}:${index}`
                const saved = lyricHighlights[hymn.id]?.[key]
                const highlight = saved?.text === block.text ? highlightColors[saved.color] : undefined
                const isSelected = selected.includes(key)
                return (
                <Pressable key={key} accessibilityRole="button"
                  accessibilityLabel={`${block.isRefrain ? 'Refrão' : `Estrofe ${s.number}`}${highlight ? `, marcado em ${saved.color}` : ''}: ${block.text}`}
                  accessibilityHint="Toca para selecionar ou desmarcar este trecho."
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => toggleBlock(key)}
                  style={{ marginTop: index > 0 ? 16 : 0, borderWidth: 2, borderRadius: 8, padding: 6, borderColor: isSelected ? colors.primary : 'transparent', backgroundColor: highlight?.background ?? (isSelected ? (colors.dark ? '#24433F' : '#E5F4F2') : 'transparent') }}>
                  {block.isRefrain && <Text style={{ color: highlight?.text ?? colors.muted, fontWeight: '700', fontStyle: 'italic', textAlign: 'center' }}>Refrão</Text>}
                  {hasChords && showChords ? (
                    <ChordLyrics
                      text={block.chorded ?? block.text}
                      semitones={semitones}
                      preferFlats={flats}
                      showChords={showChords}
                      mode={mode}
                      fontSize={settings.fontSize}
                      isRefrain={block.isRefrain}
                      textColor={highlight?.text}
                    />
                  ) : (
                    <Text style={{ color: highlight?.text ?? colors.text, fontSize: settings.fontSize, lineHeight: Math.round(settings.fontSize * 1.65), textAlign: 'center', fontWeight: block.isRefrain ? '700' : '400', fontStyle: block.isRefrain ? 'italic' : 'normal' }}>{block.text}</Text>
                  )}
                </Pressable>
              )})}
            </View>
          ))}
          <View style={{ alignItems: 'center', marginBottom: 12, gap: 8 }}>
            <Btn
              label={hasChords ? 'Editar cifras' : 'Adicionar cifras'}
              onPress={() => router.push({ pathname: '/chords/[id]', params: { id: hymn.id } })}
            />
            {isDesktop() && (
              <Btn label="Projetar letra" onPress={() => router.push({ pathname: '/projector/[id]', params: { id: hymn.id } })} />
            )}
          </View>
          {hymn.references.length > 0 && (
            <Text style={{ color: colors.muted, textAlign: 'center' }}>{hymn.references.join(' · ')}</Text>
          )}
        </View>
      ) : (
        <View style={{ marginTop: 12, gap: 8 }}>
          {m && (
            <>
              {m.key ? <Text style={{ color: colors.text }}>Tonalidade: {currentKey ?? m.key}</Text> : null}
              {m.timeSignature ? <Text style={{ color: colors.text }}>Compasso: {m.timeSignature}</Text> : null}
              {m.bpm ? <Text style={{ color: colors.text }}>BPM: {m.bpm}</Text> : null}
              {m.rhythm ? <Text style={{ color: colors.text }}>Ritmo: {m.rhythm}</Text> : null}
              {!m.reviewed && (
                <Text style={{ color: colors.muted }}>⚠ Informação musical ainda não verificada.</Text>
              )}
            </>
          )}
          {hasChords ? (
            <>
              <Text style={[styles.h, { color: colors.text }]}>Guitarra</Text>
              <View style={styles.diagrams}>
                {diagramChords.map((c) => <GuitarChordDiagram key={c} chord={c} />)}
              </View>
              <Text style={[styles.h, { color: colors.text }]}>Teclado</Text>
              <View style={styles.diagrams}>
                {diagramChords.map((c) => <KeyboardNoteDiagram key={c} chord={c} />)}
              </View>
            </>
          ) : (
            !m && <Text style={{ color: colors.muted }}>Ainda não há cifras para este cântico. Usa &quot;Adicionar cifras&quot; na aba Letra.</Text>
          )}
        </View>
      )}

      {hymn.titleDerived && (
        <Text style={{ color: colors.muted, marginTop: 8, fontSize: 13 }}>Título provisório (primeira linha da letra).</Text>
      )}
      {hymn.reviewStatus !== 'reviewed' && (
        <Text style={{ color: colors.muted, marginTop: 16, fontSize: 13 }}>Conteúdo ainda não revisto.</Text>
      )}
      <View style={[styles.row, { marginTop: 16, justifyContent: 'space-between' }]}>
        <View style={{ opacity: prev ? 1 : 0.4 }}>
          <Btn label={prev ? `‹ ${prev.number}` : '‹'} a11y="Cântico anterior" onPress={() => go(prev)} />
        </View>
        <View style={{ opacity: next ? 1 : 0.4 }}>
          <Btn label={next ? `${next.number} ›` : '›'} a11y="Cântico seguinte" onPress={() => go(next)} />
        </View>
      </View>
      <HymnFooter hymnNumber={hymn.number} />
    </ScrollView>
    {tab === 'lyrics' && chosenBlocks.length > 0 && (
      <View style={{ padding: 10, paddingBottom: 10 + insets.bottom, gap: 8, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.surface }}>
        <Text style={{ color: colors.text, textAlign: 'center' }}>{chosenBlocks.length} {chosenBlocks.length === 1 ? 'trecho selecionado' : 'trechos selecionados'}</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 6 }}>
          <Btn label="Copiar" onPress={() => void copy()} />
          <Btn label="Partilhar" onPress={() => void share()} />
          {chosenBlocks.length === 1 && <Btn label="Selecionar parte" onPress={() => setPartial(true)} />}
          <Btn label="Limpar seleção" onPress={() => { setSelected([]); setActionMessage('') }} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 6 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Remover marcação" onPress={() => void mark(null)}
            style={[styles.swatch, { borderColor: colors.border, backgroundColor: colors.background }]}>
            <Text style={{ color: colors.text, fontSize: 20 }}>×</Text>
          </Pressable>
          {(Object.keys(highlightColors) as HighlightColor[]).map((color) => (
            <Pressable key={color} accessibilityRole="button" accessibilityLabel={`Marcar em ${color}`} onPress={() => void mark(color)}
              style={[styles.swatch, { backgroundColor: highlightColors[color].background, borderColor: colors.border }]} />
          ))}
        </View>
        {actionMessage ? <Text accessibilityLiveRegion="polite" style={{ color: colors.text, textAlign: 'center' }}>{actionMessage}</Text> : null}
      </View>
    )}
    <Modal visible={partial && chosenBlocks.length === 1} transparent animationType="fade" onRequestClose={() => setPartial(false)}>
      <View style={{ flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#0009' }}>
        <View style={{ backgroundColor: colors.surface, borderRadius: 12, padding: 16, maxHeight: '80%', width: '100%', maxWidth: 800, alignSelf: 'center', gap: 8 }}>
          <Text style={{ color: colors.text }}>Mantém pressionado o texto para selecionar uma parte.</Text>
          <ScrollView keyboardShouldPersistTaps="handled">
            {chosenBlocks.length === 1 && <LyricSelection text={chosenBlocks[0].text} fontSize={settings.fontSize} isRefrain={chosenBlocks[0].isRefrain} />}
          </ScrollView>
          <Btn label="Fechar" onPress={() => setPartial(false)} />
        </View>
      </View>
    </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  btn: { minHeight: 44, minWidth: 44, paddingHorizontal: 12, borderWidth: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  panel: { marginTop: 12, padding: 12, borderWidth: 1, borderRadius: 12, gap: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  stanza: { marginBottom: 24 },
  fav: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  translation: { width: 44, height: 44, marginLeft: 'auto', alignItems: 'center', justifyContent: 'center' },
  swatch: { width: 44, height: 44, borderWidth: 1, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  h: { fontSize: 18, fontWeight: '600', marginTop: 12 },
  diagrams: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
})
