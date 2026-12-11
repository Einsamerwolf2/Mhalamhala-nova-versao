import { useMemo, useState } from 'react'
import { FlatList, Platform, Pressable, Text, useWindowDimensions, View } from 'react-native'
import { EmptyState, HymnRow, HymnTile, SearchBar } from '../../src/components/HymnRow'
import { catalogue, hymnById, searchIndex } from '../../src/lib/catalogue'
import { LANGUAGE_LABEL, type Language } from '../../src/lib/language'
import { searchHymnStart } from '../../src/lib/search'
import { useStore } from '../../src/lib/store'

type Filter = 'all' | Language

export default function Home() {
  const { colors, recent } = useStore()
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const available = useMemo(
    () => (Object.keys(LANGUAGE_LABEL) as Language[]).filter((l) => catalogue.hymns.some((h) => h.language === l)),
    [],
  )
  const data = useMemo(
    () => searchHymnStart(searchIndex, query).filter((h) => filter === 'all' || h.language === filter),
    [filter, query],
  )
  const { width } = useWindowDimensions()
  // Grid only on the web/desktop version; phones keep the list
  const grid = Platform.OS === 'web'
  const columns = grid ? Math.max(2, Math.min(6, Math.floor(width / 170))) : 1
  const recentHymns = recent.map(hymnById).filter((h) => h !== undefined).slice(0, 3)
  return (
    <View style={{ flex: 1 }}>
      <SearchBar value={query} onChange={setQuery} placeholder="Número ou início do título…" label="Busca rápida de cânticos" />
      <View style={{ padding: 12 }}>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {(['all', ...available] as Filter[]).map((f) => (
            <Pressable
              key={f}
              accessibilityRole="button"
              accessibilityState={{ selected: filter === f }}
              onPress={() => setFilter(f)}
              style={{
                minHeight: 44,
                paddingHorizontal: 14,
                justifyContent: 'center',
                borderRadius: 22,
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: filter === f ? colors.primary : colors.surface,
              }}
            >
              <Text style={{ color: filter === f ? '#fff' : colors.text }}>
                {f === 'all' ? 'Todos' : LANGUAGE_LABEL[f]}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      <FlatList
        key={columns}
        numColumns={columns}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={grid ? { paddingHorizontal: 7, paddingBottom: 16 } : undefined}
        data={data}
        keyExtractor={(h) => h.id}
        renderItem={({ item }) => (grid ? <HymnTile hymn={item} columns={columns} showLanguageCode={filter === 'all'} /> : <HymnRow hymn={item} showLanguageCode={filter === 'all'} />)}
        initialNumToRender={24}
        ListHeaderComponent={!query.trim() && recentHymns.length ? (
          <View style={{ marginBottom: 12 }}>
            <Text style={{ color: colors.primary, fontWeight: '700', padding: 12 }}>Cânticos recentes</Text>
            {recentHymns.map((hymn) => <HymnRow key={hymn.id} hymn={hymn} showLanguageCode={filter === 'all'} />)}
            <Text style={{ color: colors.muted, fontWeight: '700', paddingHorizontal: 12, paddingTop: 16 }}>{filter === 'all' ? 'Todos os cânticos' : 'Cânticos'}</Text>
          </View>
        ) : undefined}
        ListEmptyComponent={<EmptyState text={query.trim() ? 'Nenhum cântico encontrado.' : 'Nenhum cântico neste idioma.'} />}
      />
    </View>
  )
}
