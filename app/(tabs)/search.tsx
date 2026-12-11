import { useMemo, useState } from 'react'
import { useRouter } from 'expo-router'
import { FlatList, Pressable, Text, View } from 'react-native'
import { EmptyState, HymnRow, SearchBar } from '../../src/components/HymnRow'
import { newTestamentBooks, oldTestamentBooks } from '../../src/data/bibleBooks'
import { searchBibleBooks } from '../../src/lib/bibleSearch'
import { searchBibleText } from '../../src/lib/bibleText'
import { searchIndex } from '../../src/lib/catalogue'
import { search } from '../../src/lib/search'
import { useStore } from '../../src/lib/store'

const books = [...oldTestamentBooks, ...newTestamentBooks]

export default function SearchScreen() {
  const [q, setQ] = useState('')
  const { colors } = useStore()
  const router = useRouter()
  const results = useMemo(() => search(searchIndex, q), [q])
  const bibleResults = useMemo(() => q.trim() ? searchBibleBooks(books, q) : [], [q])
  const verseResults = useMemo(() => searchBibleText(q, 51), [q])
  return (
    <FlatList
      data={results}
      keyboardShouldPersistTaps="handled"
      keyExtractor={(h) => h.id}
      renderItem={({ item }) => <HymnRow hymn={item} query={q} />}
      ListHeaderComponent={
        <View>
          <SearchBar value={q} onChange={setQ} placeholder="Cântico, livro ou texto bíblico…" label="Pesquisa global" />
          <Text style={{ color: colors.muted, paddingHorizontal: 16, paddingBottom: 8 }}>Pesquisa nos livros bíblicos com texto disponível.</Text>
          {bibleResults.length > 0 && (
            <View>
              <Text style={{ color: colors.primary, fontWeight: '700', paddingHorizontal: 16, paddingVertical: 8 }}>Bíblia</Text>
              {bibleResults.map(({ book, chapter }) => (
                <Pressable key={book.name} accessibilityRole="button"
                  onPress={() => router.push({ pathname: '/bible/[book]', params: { book: book.name, chapter: String(chapter ?? 1) } })}
                  style={{ minHeight: 48, paddingHorizontal: 16, justifyContent: 'center', backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border }}>
                  <Text style={{ color: colors.text }}>{book.name}{chapter ? ` ${chapter}` : ''} · {book.chapters} cap.</Text>
                </Pressable>
              ))}
            </View>
          )}
          {verseResults.length > 0 && (
            <View>
              <Text style={{ color: colors.primary, fontWeight: '700', paddingHorizontal: 16, paddingVertical: 8 }}>Versículos {verseResults.length > 50 ? '(primeiros 50)' : ''}</Text>
              {verseResults.slice(0, 50).map((verse) => (
                <Pressable key={`${verse.book}:${verse.chapter}:${verse.number}`} accessibilityRole="button"
                  onPress={() => router.push({ pathname: '/bible/[book]', params: { book: verse.book, chapter: String(verse.chapter), verse: verse.number } })}
                  style={{ minHeight: 48, padding: 16, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border }}>
                  <Text style={{ color: colors.primary, fontWeight: '700' }}>{verse.book} {verse.chapter}:{verse.number}</Text>
                  <Text style={{ color: colors.text }} numberOfLines={3}>{verse.text}</Text>
                </Pressable>
              ))}
            </View>
          )}
          {results.length > 0 && <Text style={{ color: colors.primary, fontWeight: '700', paddingHorizontal: 16, paddingVertical: 8 }}>Cânticos</Text>}
        </View>
      }
      ListEmptyComponent={
        bibleResults.length || verseResults.length ? undefined : <EmptyState text={q.trim() ? 'Nenhum resultado.' : 'Pesquisa por número, título, letra, livro, capítulo ou texto bíblico.'} />
      }
    />
  )
}
