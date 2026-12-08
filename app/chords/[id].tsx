import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { useRef, useState } from 'react'
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { stripChords } from '../../src/lib/chords'
import { hymnById } from '../../src/lib/catalogue'
import { useStore } from '../../src/lib/store'

const QUICK = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'Am', 'Bm', 'Dm', 'Em', 'F#m', 'G7', 'D7', 'A7', 'E7']

export default function ChordEditor() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const hymn = hymnById(String(id))
  const { colors, userChords, saveChords } = useStore()
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const [texts, setTexts] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      (hymn?.stanzas ?? []).map((s) => [String(s.number), userChords[hymn!.id]?.[String(s.number)] ?? s.chorded ?? s.lyrics]),
    ),
  )
  const focus = useRef<{ key: string; start: number; end: number } | null>(null)

  if (!hymn) return <Text style={{ color: colors.text, padding: 16 }}>Cântico não encontrado.</Text>

  const insert = (chord: string) => {
    const f = focus.current
    if (!f) return Alert.alert('Cifras', 'Toca primeiro no sítio da letra onde o acorde começa.')
    const t = texts[f.key]
    setTexts((x) => ({ ...x, [f.key]: `${t.slice(0, f.start)}[${chord}]${t.slice(f.end)}` }))
    const pos = f.start + chord.length + 2
    focus.current = { key: f.key, start: pos, end: pos }
  }

  const save = () => {
    const out: Record<string, string> = {}
    for (const s of hymn.stanzas) {
      const t = texts[String(s.number)] ?? ''
      if (!/\[[^\]]+\]/.test(t)) continue
      if (stripChords(t) !== s.lyrics) {
        Alert.alert('Texto alterado', `A estrofe ${s.number} tem a letra diferente do original. Só podes acrescentar acordes entre [ ].`)
        return
      }
      out[String(s.number)] = t
    }
    saveChords(hymn.id, out)
    router.back()
  }

  const clear = () =>
    Alert.alert('Remover cifras', 'Apagar as cifras deste cântico?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Apagar',
        style: 'destructive',
        onPress: () => {
          saveChords(hymn.id, {})
          router.back()
        },
      },
    ])

  const box = { borderRadius: 10, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' } as const

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ title: `Cifras · ${hymn.number}` }} />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, maxWidth: 800, width: '100%', alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
        <Text style={{ color: colors.muted }}>
          Escreve o acorde entre colchetes antes da sílaba onde muda, por exemplo [G]Ha [D]nkhensa. A letra não pode ser alterada.
        </Text>
        {hymn.stanzas.map((s) => {
          const key = String(s.number)
          return (
            <View key={key} style={{ gap: 4 }}>
              <Text style={{ color: colors.primary, fontWeight: '700' }}>Estrofe {s.number}</Text>
              <TextInput
                multiline
                value={texts[key]}
                onChangeText={(v) => setTexts((x) => ({ ...x, [key]: v }))}
                onSelectionChange={(e) => (focus.current = { key, ...e.nativeEvent.selection })}
                style={{
                  color: colors.text,
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderWidth: 1,
                  borderRadius: 10,
                  padding: 12,
                  fontSize: 16,
                  minHeight: 90,
                  textAlignVertical: 'top',
                }}
              />
            </View>
          )
        })}
      </ScrollView>
      <View style={{ backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border, padding: 8, paddingBottom: 8 + insets.bottom, gap: 8 }}>
        <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {QUICK.map((c) => (
            <Pressable key={c} onPress={() => insert(c)} style={[box, { minWidth: 48, minHeight: 44, paddingHorizontal: 10 }]}>
              <Text style={{ color: colors.primary, fontWeight: '700' }}>{c}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable onPress={clear} style={[box, { flex: 1, minHeight: 48 }]}>
            <Text style={{ color: colors.text }}>Apagar cifras</Text>
          </Pressable>
          <Pressable onPress={save} style={[box, { flex: 2, minHeight: 48, backgroundColor: colors.primary, borderWidth: 0 }]}>
            <Text style={{ color: '#fff', fontWeight: '700' }}>Guardar</Text>
          </Pressable>
        </View>
      </View>
    </View>
  )
}
