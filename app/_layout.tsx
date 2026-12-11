import { DefaultTheme, Stack, ThemeProvider } from 'expo-router'
import { useKeepAwake } from 'expo-keep-awake'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { UpdateProvider } from '../src/components/UpdateProvider'
import { StoreProvider, useStore } from '../src/lib/store'
import { useReducedMotion } from '../src/lib/useReducedMotion'

function Shell() {
  useKeepAwake() // screen never locks while the app is open
  const { colors } = useStore()
  const reducedMotion = useReducedMotion()
  // Navigation theme must follow the app palette, otherwise screens keep the default light background
  const theme = {
    ...DefaultTheme,
    dark: colors.dark,
    colors: {
      ...DefaultTheme.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
    },
  }
  return (
    <ThemeProvider value={theme}>
      <StatusBar style={colors.dark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.primary,
          headerTitleStyle: { color: colors.text },
          contentStyle: { backgroundColor: colors.background },
          animation: reducedMotion ? 'none' : 'fade',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="hymn/[id]" options={{ title: '' }} />
        <Stack.Screen name="bible/[book]" options={{ title: 'Bíblia' }} />
        <Stack.Screen name="about" options={{ title: 'Sobre nós' }} />
        <Stack.Screen name="favorites" options={{ title: 'Favoritos' }} />
        <Stack.Screen name="setlists" options={{ title: 'Listas de culto' }} />
        <Stack.Screen name="chords/[id]" options={{ title: 'Cifras' }} />
        <Stack.Screen name="projector/[id]" options={{ title: 'Projetar' }} />
        <Stack.Screen name="projector-view" options={{ headerShown: false }} />
        <Stack.Screen name="reader" options={{ title: 'Leitor com rolagem' }} />
      </Stack>
    </ThemeProvider>
  )
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <UpdateProvider><Shell /></UpdateProvider>
      </StoreProvider>
    </SafeAreaProvider>
  )
}
