import { useMemo, useState } from 'react'
import { FlatList } from 'react-native'
import { EmptyState, HymnRow, SearchBar } from '../../src/components/HymnRow'
import { searchIndex } from '../../src/lib/catalogue'
import { search } from '../../src/lib/search'

export default function SearchScreen() {
  const [q, setQ] = useState('')
  const results = useMemo(() => search(searchIndex, q), [q])
  return (
    <FlatList
      data={results}
      keyboardShouldPersistTaps="handled"
      keyExtractor={(h) => h.id}
      renderItem={({ item }) => <HymnRow hymn={item} query={q} />}
      ListHeaderComponent={<SearchBar value={q} onChange={setQ} />}
      ListEmptyComponent={
        <EmptyState text={q.trim() ? 'Nenhum resultado.' : 'Pesquise por número, título ou palavras da letra.'} />
      }
    />
  )
}
