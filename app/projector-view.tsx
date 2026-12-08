import { Stack } from 'expo-router'
import { useEffect, useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { lastProjectorPayload, listenProjector, type ProjectorPayload } from '../src/lib/desktop'

const THEMES = {
  teal: { bg: '#057978', fg: '#ffffff' },
  dark: { bg: '#000000', fg: '#ffffff' },
  light: { bg: '#ffffff', fg: '#111111' },
}

// Fullscreen output window, driven by the controller screen through a BroadcastChannel
export default function ProjectorView() {
  const [p, setP] = useState<ProjectorPayload>(() => lastProjectorPayload() ?? {})
  const [full, setFull] = useState(false)

  useEffect(() => listenProjector(setP), [])
  useEffect(() => {
    const onFs = () => setFull(Boolean(document.fullscreenElement))
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !document.fullscreenElement && window.close()
    document.addEventListener('fullscreenchange', onFs)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('fullscreenchange', onFs)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const t = THEMES[p.theme ?? 'teal']
  const vh = typeof window !== 'undefined' ? window.innerHeight / 100 : 8

  return (
    <Pressable
      onPress={() => !full && void document.documentElement.requestFullscreen?.()}
      style={{ flex: 1, backgroundColor: p.blank ? '#000000' : t.bg, alignItems: 'center', justifyContent: 'center', padding: 32 }}
    >
      <Stack.Screen options={{ headerShown: false }} />
      {!p.blank && (
        <View style={{ alignItems: 'center' }}>
          {p.title ? (
            <Text style={{ color: t.fg, opacity: 0.7, fontSize: vh * 3, letterSpacing: 2, marginBottom: vh * 3, textTransform: 'uppercase' }}>
              {p.title}
            </Text>
          ) : null}
          <Text style={{ color: t.fg, fontSize: vh * (p.fontSize ?? 6), lineHeight: vh * (p.fontSize ?? 6) * 1.35, fontWeight: '600', textAlign: 'center' }}>
            {p.text || 'MHALAMHALA'}
          </Text>
        </View>
      )}
      {!full && !p.blank && (
        <Text style={{ position: 'absolute', bottom: 12, color: t.fg, opacity: 0.4 }}>Clica para ecrã inteiro</Text>
      )}
    </Pressable>
  )
}
