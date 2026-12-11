import { Tabs } from 'expo-router'
import type { ColorValue } from 'react-native'
import { Text } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useStore } from '../../src/lib/store'
import { useReducedMotion } from '../../src/lib/useReducedMotion'

const icon = (glyph: string) => function TabIcon({ color }: { color: ColorValue }) {
  return <Text style={{ color, fontSize: 26 }}>{glyph}</Text>
}

const icons = { hymns: icon('♫'), search: icon('⌕'), bible: icon('▤'), settings: icon('⚙') }

export default function TabsLayout() {
  const { colors } = useStore()
  const reducedMotion = useReducedMotion()
  const insets = useSafeAreaInsets()
  const bottomPadding = Math.max(insets.bottom, 8)
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, height: 64 + bottomPadding, paddingTop: 4, paddingBottom: bottomPadding },
        tabBarLabelStyle: { fontSize: 13 },
        headerStyle: { backgroundColor: colors.surface },
        headerTitleStyle: { color: colors.text },
        sceneStyle: { backgroundColor: colors.background },
        animation: reducedMotion ? 'none' : 'fade',
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Hinos', headerTitle: 'Mhalamhala', tabBarIcon: icons.hymns }} />
      <Tabs.Screen name="search" options={{ title: 'Pesquisar', tabBarIcon: icons.search }} />
      <Tabs.Screen name="bible" options={{ title: 'Bíblia', tabBarIcon: icons.bible }} />
      <Tabs.Screen name="settings" options={{ title: 'Definições', tabBarIcon: icons.settings }} />
    </Tabs>
  )
}
