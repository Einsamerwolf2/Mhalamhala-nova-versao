import { useRouter } from 'expo-router'
import { FlatList, Pressable, Text } from 'react-native'
import { EmptyState, HymnRow } from '../../src/components/HymnRow'
import { catalogue } from '../../src/lib/catalogue'
import { useStore } from '../../src/lib/store'

export default function Favorites() {
  const { favorites, colors } = useStore()
  const router = useRouter()
  const hymns = catalogue.hymns.filter((h) => favorites.includes(h.id))
  return (
    <FlatList
      data={hymns}
      ListHeaderComponent={
        <Pressable accessibilityRole="button" onPress={() => router.push('/setlists')} style={{ margin: 12, padding: 14, borderRadius: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface }}>
          <Text style={{ color: colors.primary, fontWeight: '700' }}>Listas de culto ›</Text>
        </Pressable>
      }
      keyExtractor={(h) => h.id}
      renderItem={({ item }) => <HymnRow hymn={item} />}
      ListEmptyComponent={<EmptyState text="Ainda não tem favoritos. Toque na ☆ num cântico." />}
    />
  )
}
