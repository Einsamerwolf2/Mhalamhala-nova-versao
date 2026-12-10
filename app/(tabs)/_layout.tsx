import { Tabs } from 'expo-router'
import type { ColorValue } from 'react-native'
import { Text } from 'react-native'
import { useStore } from '../../src/lib/store'

const icon = (glyph: string) => ({ color }: { color: ColorValue }) => <Text style={{ color, fontSize: 20 }}>{glyph}</Text>

export default function TabsLayout() {
  const { colors } = useStore()
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        headerStyle: { backgroundColor: colors.surface },
        headerTitleStyle: { color: colors.text },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Início', headerTitle: 'MHALAMHALA', tabBarIcon: icon('♫') }} />
      <Tabs.Screen name="search" options={{ title: 'Pesquisar', tabBarIcon: icon('⌕') }} />
      <Tabs.Screen name="favorites" options={{ title: 'Favoritos', tabBarIcon: icon('★') }} />
      <Tabs.Screen name="bible" options={{ title: 'Bíblia', tabBarIcon: icon('▤') }} />
      <Tabs.Screen name="settings" options={{ title: 'Definições', tabBarIcon: icon('⚙') }} />
    </Tabs>
  )
}
