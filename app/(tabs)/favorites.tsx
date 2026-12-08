import { FlatList } from 'react-native'
import { EmptyState, HymnRow } from '../../src/components/HymnRow'
import { catalogue } from '../../src/lib/catalogue'
import { useStore } from '../../src/lib/store'

export default function Favorites() {
  const { favorites } = useStore()
  const hymns = catalogue.hymns.filter((h) => favorites.includes(h.id))
  return (
    <FlatList
      data={hymns}
      keyExtractor={(h) => h.id}
      renderItem={({ item }) => <HymnRow hymn={item} />}
      ListEmptyComponent={<EmptyState text="Ainda não tem favoritos. Toque na ☆ num cântico." />}
    />
  )
}
