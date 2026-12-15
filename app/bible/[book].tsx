import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import * as Clipboard from 'expo-clipboard'
import { useRef, useState } from 'react'
import { Image, Modal, Pressable, ScrollView, Share, Text, View } from 'react-native'
import type { ScrollViewInstance } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { newTestamentBooks, oldTestamentBooks } from '../../src/data/bibleBooks'
import { SelectionActionPanel } from '../../src/components/SelectionActionPanel'
import { bibleChapter, bibleSelectionText, chapterVerses, isBibleChapterPartial } from '../../src/lib/bibleText'
import { highlightColors, type HighlightColor } from '../../src/lib/lyricHighlights'
import { lyricShareMessage } from '../../src/lib/lyricSelection'
import { useStore } from '../../src/lib/store'

const books = [...oldTestamentBooks, ...newTestamentBooks]

export default function BibleChapter() {
  const { book: bookName, chapter: chapterParam, verse: targetVerse } = useLocalSearchParams<{ book: string; chapter?: string; verse?: string }>()
  const { colors, settings, bibleHighlights, markBible } = useStore()
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const scroll = useRef<ScrollViewInstance>(null)
  const [picker, setPicker] = useState<'book' | 'chapter' | null>(null)
  const [selected, setSelected] = useState<string[]>([])
  const [showTranslation, setShowTranslation] = useState(false)
  const [actionMessage, setActionMessage] = useState('')
  const [selectionChapter, setSelectionChapter] = useState({ bookName, chapterParam })
  const book = books.find((item) => item.name === bookName)
  const chapter = chapterParam === undefined ? 1 : /^\d+$/.test(chapterParam) ? Number(chapterParam) : NaN

  if (selectionChapter.bookName !== bookName || selectionChapter.chapterParam !== chapterParam) {
    setSelectionChapter({ bookName, chapterParam })
    setSelected([])
    setShowTranslation(false)
    setActionMessage('')
  }

  if (!book || !Number.isInteger(chapter) || chapter < 1 || chapter > book.chapters) {
    return <Text style={{ color: colors.text, padding: 16 }}>Livro ou capítulo não encontrado. Volta à Bíblia para escolher uma referência válida.</Text>
  }

  const select = (name: string, number: number) => {
    setPicker(null)
    router.setParams({ book: name, chapter: String(number), verse: '' })
  }
  const control = { minHeight: 48, paddingHorizontal: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' } as const
  const sections = bibleChapter(book.name, chapter)
  const verses = sections ? chapterVerses(sections) : []
  const hasTranslation = sections?.some((section) => 'number' in section && Boolean(section.translation?.trim())) ?? false
  const chapterId = `${book.name}:${chapter}`
  const chosen = verses.filter((verse) => selected.includes(verse.number))
  const selectionText = bibleSelectionText(book.name, chapter, verses, selected)
  const selectionReference = chosen.length <= 3
    ? `${book.name} ${chapter}:${chosen.map((verse) => verse.number).join(', ')}`
    : `${book.name} ${chapter} · ${chosen.length} versículos`
  const mark = async (color: HighlightColor | null) => {
    try {
      await markBible(chapterId, chosen.map((verse) => ({ key: verse.number, text: verse.text })), color)
      setActionMessage(color === null ? 'Marcações removidas.' : 'Marcações guardadas.')
    } catch (error) {
      setActionMessage(error instanceof Error ? `Não foi possível guardar a marcação: ${error.message}` : 'Não foi possível guardar a marcação.')
    }
  }
  const copy = async () => {
    try {
      const copied = await Clipboard.setStringAsync(selectionText)
      setActionMessage(copied ? 'Versículos copiados.' : 'Não foi possível copiar os versículos.')
    } catch (error) {
      setActionMessage(error instanceof Error ? `Não foi possível copiar: ${error.message}` : 'Não foi possível copiar os versículos.')
    }
  }
  const share = async () => {
    try {
      await Share.share({ message: lyricShareMessage(selectionText) })
      setActionMessage('')
    } catch (error) {
      setActionMessage(error instanceof Error ? `Não foi possível partilhar: ${error.message}` : 'Não foi possível partilhar os versículos.')
    }
  }

  return (
    <View style={{ flex: 1, padding: 16, gap: 16, width: '100%', maxWidth: 800, alignSelf: 'center' }}>
      <Stack.Screen options={{ title: 'Bíblia' }} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={`Livro: ${book.name}`} onPress={() => setPicker('book')} style={[control, { flex: 1 }]}>
          <Text style={{ color: colors.text, fontSize: 16, flexShrink: 1 }}>{book.name}</Text>
          <Text style={{ color: colors.muted }}> ▼</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={`Capítulo: ${chapter}`} onPress={() => setPicker('chapter')} style={[control, { minWidth: 100 }]}>
          <Text style={{ color: colors.text, fontSize: 16 }}>{chapter}</Text>
          <Text style={{ color: colors.muted }}> ▼</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tradução para português"
          accessibilityState={{ expanded: showTranslation }}
          onPress={() => setShowTranslation((visible) => !visible)}
          style={{ width: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, borderRadius: 10 }}
        >
          <Image source={require('../../assets/translation.png')} style={{ width: 28, height: 28 }} />
        </Pressable>
      </View>
      {showTranslation && !hasTranslation ? (
        <Text style={{ color: colors.muted, fontStyle: 'italic', textAlign: 'right' }}>
          Tradução ainda não disponível. Será adicionada numa versão futura.
        </Text>
      ) : null}
      {sections ? (
        <ScrollView key={`${chapterId}:${targetVerse ?? ''}`} ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 24 + insets.bottom }}>
          {isBibleChapterPartial(book.name, chapter) ? (
            <Text accessibilityRole="alert" style={{ color: colors.accent, marginBottom: 12, fontWeight: '600' }}>
              Este capítulo está incompleto e ainda em revisão.
            </Text>
          ) : null}
          <Text style={{ color: colors.muted, marginBottom: 12 }}>Toca nos versículos para selecionar ou retirar da seleção.</Text>
          {sections.map((section, index) => {
            if ('title' in section) return <Text key={`title-${index}`} style={{ color: colors.primary, fontWeight: '700', fontSize: 17, marginVertical: 12 }}>{section.title}</Text>
            const fullVerse = verses.find((item) => item.number === section.number)
            const saved = bibleHighlights[chapterId]?.[section.number]
            const highlight = saved?.text === fullVerse?.text ? highlightColors[saved.color] : undefined
            const isSelected = selected.includes(section.number)
            return (
              <Pressable key={`${section.number}-${index}`} accessibilityRole="button"
                accessibilityLabel={`${book.name} ${chapter}:${section.number}${section.continuation ? ', continuação' : ''}: ${section.text}`}
                accessibilityHint="Toca para selecionar ou retirar da seleção."
                accessibilityState={{ selected: isSelected }}
                onLayout={(event) => {
                  if (targetVerse === section.number && !section.continuation) scroll.current?.scrollTo({ y: event.nativeEvent.layout.y, animated: false })
                }}
                onPress={() => {
                  setSelected((current) => current.includes(section.number) ? current.filter((value) => value !== section.number) : [...current, section.number])
                  setActionMessage('')
                }}
                style={{ padding: 8, marginBottom: 3, borderRadius: 8, borderWidth: 1, borderColor: isSelected ? colors.primary : 'transparent', backgroundColor: highlight?.background ?? (isSelected ? (colors.dark ? '#24433F' : '#E5F4F2') : 'transparent') }}>
                <Text style={{ color: highlight?.text ?? colors.text, fontSize: settings.fontSize, lineHeight: Math.round(settings.fontSize * 1.55) }}>
                  {!section.continuation && <Text style={{ color: highlight?.text ?? colors.primary, fontWeight: '700' }}>{section.number} </Text>}{section.text}
                </Text>
                {showTranslation && section.translation?.trim() ? (
                  <Text style={{ color: colors.muted, fontSize: settings.fontSize, lineHeight: Math.round(settings.fontSize * 1.55), fontStyle: 'italic', marginTop: 4 }}>
                    {section.translation}
                  </Text>
                ) : null}
              </Pressable>
            )
          })}
          <Text style={{ color: colors.muted, fontSize: 12, marginTop: 16 }}>
            {book.name === 'Genesa' ? 'Fonte: Mhalamhala. Todos os direitos reservados a Mhalamhala ni Bibele Ya Xilande. Texto extraído do PDF, ainda sujeito a revisão.' : 'Texto sujeito a revisão.'}
          </Text>
        </ScrollView>
      ) : (
        <Text accessibilityLiveRegion="polite" style={{ color: colors.muted }}>
          {book.name} {chapter}: os versículos ainda não estão disponíveis.
        </Text>
      )}
      {chosen.length > 0 && (
        <SelectionActionPanel
          heading={selectionReference}
          selectionLabel={`${chosen.length} ${chosen.length === 1 ? 'versículo selecionado' : 'versículos selecionados'}`}
          activeColors={(Object.keys(highlightColors) as HighlightColor[]).filter((color) => chosen.every((verse) => {
            const saved = bibleHighlights[chapterId]?.[verse.number]
            return saved?.text === verse.text && saved.color === color
          }))}
          actionMessage={actionMessage}
          bottomInset={insets.bottom}
          onClear={() => { setSelected([]); setActionMessage('') }}
          onMark={(color) => void mark(color)}
          onCopy={() => void copy()}
          onShare={() => void share()}
        />
      )}
      <Modal visible={picker !== null} transparent animationType="fade" onRequestClose={() => setPicker(null)}>
        <View style={{ flex: 1, backgroundColor: '#0009', justifyContent: 'center', padding: 24 }}>
          <View style={{ backgroundColor: colors.surface, borderRadius: 12, padding: 16, maxHeight: '80%', width: '100%', maxWidth: 500, alignSelf: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ color: colors.text, fontSize: 18, fontWeight: '600' }}>{picker === 'book' ? 'Escolher livro' : 'Escolher capítulo'}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Fechar" onPress={() => setPicker(null)} style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: colors.text, fontSize: 20 }}>×</Text>
              </Pressable>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled">
              {picker === 'book' ? books.map((item) => (
                <Pressable key={item.name} accessibilityRole="button" accessibilityState={{ selected: item.name === book.name }}
                  onPress={() => select(item.name, 1)} style={{ minHeight: 44, justifyContent: 'center', borderBottomWidth: 1, borderBottomColor: colors.border }}>
                  <Text style={{ color: item.name === book.name ? colors.primary : colors.text }}>{item.name}</Text>
                </Pressable>
              )) : Array.from({ length: book.chapters }, (_, index) => index + 1).map((number) => (
                <Pressable key={number} accessibilityRole="button" accessibilityState={{ selected: number === chapter }}
                  onPress={() => select(book.name, number)} style={{ minHeight: 44, justifyContent: 'center', borderBottomWidth: 1, borderBottomColor: colors.border }}>
                  <Text style={{ color: number === chapter ? colors.primary : colors.text }}>{number}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  )
}
