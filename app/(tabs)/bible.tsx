import { useRouter } from 'expo-router'
import { useState } from 'react'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { newTestamentBooks, oldTestamentBooks } from '../../src/data/bibleBooks'
import { searchBibleBooks } from '../../src/lib/bibleSearch'
import { useStore } from '../../src/lib/store'

export default function Bible() {
  const { colors, settings, updateSettings } = useStore()
  const router = useRouter()
  const [testament, setTestament] = useState<'old' | 'new'>('old')
  const [query, setQuery] = useState('')
  const books = query.trim() ? [...oldTestamentBooks, ...newTestamentBooks] : testament === 'old' ? oldTestamentBooks : newTestamentBooks
  const results = searchBibleBooks(books, query)
  const grid = settings.bibleView === 'grid'

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 12, paddingBottom: 24, gap: 8, maxWidth: 800, width: '100%', alignSelf: 'center' }}>
      <TextInput
        accessibilityLabel="Pesquisar livro ou capítulo da Bíblia"
        placeholder="Ex: Genesa ou Pisalema 23…"
        placeholderTextColor={colors.muted}
        value={query}
        onChangeText={setQuery}
        style={{ minHeight: 48, borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 12, backgroundColor: colors.surface, color: colors.text }}
      />
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {([['old', 'Antigo Testamento'], ['new', 'Novo Testamento']] as const).map(([value, label]) => (
          <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: testament === value && !query.trim() }}
            onPress={() => { setTestament(value); setQuery('') }}
            style={{ flex: 1, minHeight: 44, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center', borderRadius: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: testament === value && !query.trim() ? colors.primary : colors.surface }}>
            <Text numberOfLines={1} adjustsFontSizeToFit style={{ color: testament === value && !query.trim() ? '#fff' : colors.text, fontSize: 13 }}>{label}</Text>
          </Pressable>
        ))}
        <Pressable accessibilityRole="button" accessibilityLabel={grid ? 'Mudar para lista' : 'Mudar para grelha'}
          onPress={() => updateSettings({ bibleView: grid ? 'list' : 'grid' })}
          style={{ width: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface }}>
          <Text style={{ color: colors.text, fontSize: 22 }}>{grid ? '☰' : '⊞'}</Text>
        </Pressable>
      </View>
      {query.trim() ? <Text style={{ color: colors.muted, fontSize: 12 }}>Resultados nos dois testamentos</Text> : null}
      {results.length === 0 ? <Text accessibilityLiveRegion="polite" style={{ color: colors.muted }}>Nenhum livro ou capítulo encontrado.</Text> : null}
      <View style={{ flexDirection: grid ? 'row' : 'column', flexWrap: grid ? 'wrap' : 'nowrap', gap: 8 }}>
        {results.map(({ book, chapter }) => (
          <Pressable key={book.name} accessibilityRole="button"
            accessibilityLabel={`${book.name}${chapter ? `, capítulo ${chapter}` : ''}, ${book.chapters} ${book.chapters === 1 ? 'capítulo' : 'capítulos'}`}
            onPress={() => router.push({ pathname: '/bible/[book]', params: { book: book.name, chapter: String(chapter ?? 1) } })}
            style={{ width: grid ? '48%' : '100%', minHeight: 48, paddingVertical: 6, paddingHorizontal: 12, justifyContent: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 10, backgroundColor: colors.surface }}>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600' }}>{book.name}{chapter ? ` ${chapter}` : ''}</Text>
            <Text style={{ color: colors.muted, fontSize: 12 }}>{book.chapters} cap.</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  )
}
