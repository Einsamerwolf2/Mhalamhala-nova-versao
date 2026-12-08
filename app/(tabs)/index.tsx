import { useMemo, useState } from 'react'
import { FlatList, Platform, Pressable, Text, useWindowDimensions, View } from 'react-native'
import { EmptyState, HymnRow, HymnTile } from '../../src/components/HymnRow'
import { catalogue } from '../../src/lib/catalogue'
import { LANGUAGE_LABEL, type Language } from '../../src/lib/language'
import { useStore } from '../../src/lib/store'

type Filter = 'all' | Language

export default function Home() {
  const { colors } = useStore()
  const [filter, setFilter] = useState<Filter>('all')
  const available = useMemo(
    () => (Object.keys(LANGUAGE_LABEL) as Language[]).filter((l) => catalogue.hymns.some((h) => h.language === l)),
    [],
  )
  const data = useMemo(
    () => (filter === 'all' ? catalogue.hymns : catalogue.hymns.filter((h) => h.language === filter)),
    [filter],
  )
  const { width } = useWindowDimensions()
  // Grid only on the web/desktop version; phones keep the list
  const grid = Platform.OS === 'web'
  const columns = grid ? Math.max(2, Math.min(6, Math.floor(width / 170))) : 1
  return (
    <FlatList
      key={columns}
      numColumns={columns}
      contentContainerStyle={grid ? { paddingHorizontal: 7, paddingBottom: 16 } : undefined}
      data={data}
      keyExtractor={(h) => h.id}
      renderItem={({ item }) => (grid ? <HymnTile hymn={item} columns={columns} /> : <HymnRow hymn={item} />)}
      initialNumToRender={24}
      ListHeaderComponent={
        <View style={{ padding: 12, gap: 8 }}>
          <Text style={{ color: colors.muted }}>{data.length} cânticos</Text>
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
      }
      ListEmptyComponent={<EmptyState text="Catálogo vazio." />}
    />
  )
}
