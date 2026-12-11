import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { hymnById } from '../../src/lib/catalogue'
import { closeProjectorWindow, isDesktop, openProjectorWindow, sendToProjector, type ProjectorPayload } from '../../src/lib/desktop'
import { useStore } from '../../src/lib/store'

const THEMES: { v: NonNullable<ProjectorPayload['theme']>; label: string }[] = [
  { v: 'teal', label: 'Verde' },
  { v: 'dark', label: 'Preto' },
  { v: 'light', label: 'Branco' },
]

function Btn({ label, onPress, on }: { label: string; onPress: () => void; on?: boolean }) {
  const { colors } = useStore()
  return (
    <Pressable
      onPress={onPress}
      style={{
        minHeight: 48,
        paddingHorizontal: 16,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: on ? colors.primary : colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ color: on ? '#fff' : colors.text, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  )
}

export default function Projector() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const hymn = hymnById(String(id))
  const router = useRouter()
  const { colors } = useStore()
  const desktop = isDesktop()
  const [index, setIndex] = useState<number | null>(null)
  const [blank, setBlank] = useState(false)
  const [fontSize, setFontSize] = useState(6)
  const [theme, setTheme] = useState<NonNullable<ProjectorPayload['theme']>>('teal')
  const [status, setStatus] = useState<{ external: boolean; blocked: boolean } | null>(null)

  const open = () => void openProjectorWindow().then(setStatus)

  const stanza = hymn && index !== null ? hymn.stanzas[index] : undefined

  useEffect(() => {
    if (!desktop || !hymn) return
    sendToProjector({
      title: `${hymn.number}. ${hymn.title}`,
      text: stanza?.lyrics.replace(/\[[^\]]*\]/g, '') ?? '',
      blank,
      fontSize,
      theme,
    })
  }, [desktop, hymn, stanza, blank, fontSize, theme])

  if (!desktop) return <Text style={{ color: colors.text, padding: 16 }}>O projetor só está disponível na versão para computador (Windows).</Text>
  if (!hymn) return <Text style={{ color: colors.text, padding: 16 }}>Cântico não encontrado.</Text>

  const last = hymn.stanzas.length - 1
  const move = (d: number) => setIndex((i) => Math.min(last, Math.max(0, (i ?? (d > 0 ? -1 : 1)) + d)))
  const close = () => {
    closeProjectorWindow()
    router.back()
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12, maxWidth: 800, width: '100%', alignSelf: 'center' }}>
      <Stack.Screen options={{ title: 'Projetar' }} />
      <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700' }}>
        {hymn.number}. {hymn.title}
      </Text>
      <Text style={{ color: colors.muted }}>
        {status === null
          ? 'Abre a janela do projetor, arrasta-a para o projetor/monitor e clica nela para ecrã inteiro.'
          : status.blocked
            ? 'O browser bloqueou a janela. Permite janelas pop-up para este site e tenta outra vez.'
            : status.external
              ? 'Projetando no segundo ecrã. Clica na janela para ecrã inteiro; Esc sai.'
              : 'Janela aberta. Arrasta-a para o projetor/monitor e clica nela para ecrã inteiro.'}
      </Text>

      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        <Btn label="Abrir projetor" onPress={open} on={status !== null && !status.blocked} />
        <Btn label="◀ Anterior" onPress={() => move(-1)} />
        <Btn label="Seguinte ▶" onPress={() => move(1)} />
        <Btn label={blank ? 'Mostrar' : 'Ecrã vazio'} onPress={() => setBlank((b) => !b)} on={blank} />
      </View>
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <Text style={{ color: colors.text }}>Letra</Text>
        <Btn label="A−" onPress={() => setFontSize((s) => Math.max(3, s - 0.5))} />
        <Btn label="A+" onPress={() => setFontSize((s) => Math.min(12, s + 0.5))} />
        <Text style={{ color: colors.text, marginLeft: 8 }}>Fundo</Text>
        {THEMES.map((t) => (
          <Btn key={t.v} label={t.label} on={theme === t.v} onPress={() => setTheme(t.v)} />
        ))}
      </View>

      {hymn.stanzas.map((s, i) => (
        <Pressable
          key={s.number}
          onPress={() => setIndex(i)}
          style={{
            padding: 12,
            borderRadius: 12,
            borderWidth: 2,
            borderColor: index === i ? colors.primary : colors.border,
            backgroundColor: colors.surface,
          }}
        >
          <Text style={{ color: colors.primary, fontWeight: '700' }}>{s.isRefrain ? 'Refrão' : `Estrofe ${s.number}`}</Text>
          <Text style={{ color: colors.text, fontSize: 16 }}>{s.lyrics.replace(/\[[^\]]*\]/g, '')}</Text>
        </Pressable>
      ))}
      <Btn label="Fechar projetor" onPress={close} />
    </ScrollView>
  )
}
