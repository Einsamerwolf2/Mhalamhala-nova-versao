import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect, useMemo, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { ChordLyrics } from '../../src/components/ChordLyrics'
import { GuitarChordDiagram } from '../../src/components/GuitarChordDiagram'
import { HymnFooter } from '../../src/components/HymnFooter'
import { KeyboardNoteDiagram } from '../../src/components/KeyboardNoteDiagram'
import { displayChord, parseChordLine, type ChordMode } from '../../src/lib/chords'
import { hymnById, neighbours } from '../../src/lib/catalogue'
import { isDesktop } from '../../src/lib/desktop'
import { LANGUAGE_LABEL } from '../../src/lib/language'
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
  const { colors, favorites, toggleFavorite, settings, userChords } = useStore()
  const [tab, setTab] = useState<'lyrics' | 'music'>('lyrics')
  const [semitones, setSemitones] = useState(0)
  const [flats, setFlats] = useState(false)
  const [showChords, setShowChords] = useState(settings.showChords)
  const [mode, setMode] = useState<ChordMode>(settings.chordMode)
  const [showTranslationInfo, setShowTranslationInfo] = useState(false)

  useEffect(() => {
    setTab('lyrics')
    setSemitones(0)
    setShowTranslationInfo(false)
  }, [id])

  // Catalogue chords win; otherwise use the ones the user typed in the chord editor
  const stanzas = useMemo(
    () => hymn?.stanzas.map((s) => ({ ...s, chorded: s.chorded ?? userChords[hymn.id]?.[String(s.number)] })) ?? [],
    [hymn, userChords],
  )
  const chords = useMemo(() => {
    const set = new Set<string>()
    stanzas.forEach((s) =>
      s.chorded?.split('\n').forEach((l) => parseChordLine(l).forEach((seg) => seg.chord && set.add(seg.chord))),
    )
    return [...set]
  }, [stanzas])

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

  return (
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
      <Text style={{ color: colors.primary, fontWeight: '700', textAlign: 'center' }}>{hymn.number}</Text>
      <Text style={{ color: colors.text, fontSize: 24, fontWeight: '600', textAlign: 'center' }}>{hymn.title}</Text>
      {hymn.author ? <Text style={{ color: colors.muted, textAlign: 'center' }}>{hymn.author}</Text> : null}
      {meta ? <Text style={{ color: colors.muted, fontSize: 13, textAlign: 'center' }}>{meta}</Text> : null}

      <View style={styles.tabs}>
        <Btn label="Letra" selected={tab === 'lyrics'} onPress={() => setTab('lyrics')} />
        <Btn label="Música" selected={tab === 'music'} onPress={() => setTab('music')} />
      </View>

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
          {(hymn.language === 'ts' || hymn.language === 'en') && (
            <View style={{ alignItems: 'center', marginBottom: 16, gap: 8 }}>
              <Btn label="Tradução para português" selected={showTranslationInfo} onPress={() => setShowTranslationInfo((v) => !v)} />
              {showTranslationInfo && (
                <Text style={{ color: colors.muted, textAlign: 'center' }}>
                  Tradução ainda não disponível. Será adicionada numa versão futura.
                </Text>
              )}
            </View>
          )}
          {stanzas.map((s) => (
            <View
              key={s.number}
              style={[styles.stanza, s.isRefrain && { borderLeftWidth: 4, borderLeftColor: colors.primary, paddingLeft: 12 }]}
            >
              <Text style={{ color: colors.muted, fontWeight: '700', textAlign: 'center' }}>{s.isRefrain ? 'Refrão' : `${s.number}.`}</Text>
              <ChordLyrics
                text={s.chorded ?? s.lyrics}
                semitones={semitones}
                preferFlats={flats}
                showChords={showChords}
                mode={mode}
                fontSize={settings.fontSize}
              />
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
            !m && <Text style={{ color: colors.muted }}>Ainda não há cifras para este cântico. Usa "Adicionar cifras" na aba Letra.</Text>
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
  )
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', gap: 8, marginTop: 12 },
  btn: { minHeight: 44, minWidth: 44, paddingHorizontal: 12, borderWidth: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  panel: { marginTop: 12, padding: 12, borderWidth: 1, borderRadius: 12, gap: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  stanza: { marginBottom: 16 },
  fav: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  h: { fontSize: 18, fontWeight: '600', marginTop: 12 },
  diagrams: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
})
