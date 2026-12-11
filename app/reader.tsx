import AsyncStorage from '@react-native-async-storage/async-storage'
import { Stack } from 'expo-router'
import { useEffect, useRef, useState, type ComponentRef } from 'react'
import { Alert, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { useStore } from '../src/lib/store'

const KEY = 'mhalamhala.reader.v1'
type Saved = { id: string; title: string; text: string }

function Btn({ label, onPress, on, flex }: { label: string; onPress: () => void; on?: boolean; flex?: number }) {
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
        flex,
      }}
    >
      <Text style={{ color: on ? '#fff' : colors.text, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  )
}

export default function Reader() {
  const { colors } = useStore()
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [saved, setSaved] = useState<Saved[]>([])
  const [reading, setReading] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(30) // pixels per second
  const [size, setSize] = useState(32)
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null)
  const y = useRef(0)
  const maxY = useRef(0)

  useEffect(() => {
    void AsyncStorage.getItem(KEY).then((v) => v && setSaved(JSON.parse(v)))
  }, [])

  const persist = (list: Saved[]) => {
    setSaved(list)
    void AsyncStorage.setItem(KEY, JSON.stringify(list))
  }

  useEffect(() => {
    if (!playing) return
    const t = setInterval(() => {
      y.current = Math.min(maxY.current, y.current + speed / 20)
      scroll.current?.scrollTo({ y: y.current, animated: false })
      if (y.current >= maxY.current) setPlaying(false)
    }, 50)
    return () => clearInterval(t)
  }, [playing, speed])

  // Space toggles play/pause on the desktop keyboard
  useEffect(() => {
    if (Platform.OS !== 'web' || !reading) return
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault()
        setPlaying((p) => !p)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [reading])

  const save = () => {
    if (!text.trim()) return
    const name = title.trim() || text.trim().split('\n')[0].slice(0, 40)
    persist([{ id: String(Date.now()), title: name, text }, ...saved])
    Alert.alert('Guardado', name)
  }

  if (reading) {
    return (
      <View style={{ flex: 1 }}>
        <Stack.Screen options={{ title: title || 'Leitor' }} />
        <View style={{ flexDirection: 'row', gap: 8, padding: 8, flexWrap: 'wrap', alignItems: 'center', backgroundColor: colors.surface }}>
          <Btn label={playing ? '⏸ Pausa' : '▶ Iniciar'} onPress={() => setPlaying((p) => !p)} on={playing} />
          <Btn label="⟲ Início" onPress={() => { y.current = 0; scroll.current?.scrollTo({ y: 0, animated: false }) }} />
          <Text style={{ color: colors.text }}>Velocidade {speed}</Text>
          <Btn label="−" onPress={() => setSpeed((s) => Math.max(5, s - 5))} />
          <Btn label="+" onPress={() => setSpeed((s) => Math.min(200, s + 5))} />
          <Text style={{ color: colors.text }}>Letra</Text>
          <Btn label="A−" onPress={() => setSize((s) => Math.max(16, s - 4))} />
          <Btn label="A+" onPress={() => setSize((s) => Math.min(96, s + 4))} />
          <Btn label="Editar" onPress={() => { setPlaying(false); setReading(false) }} />
        </View>
        <ScrollView
          ref={scroll}
          scrollEventThrottle={50}
          onScroll={(e) => (y.current = e.nativeEvent.contentOffset.y)}
          onContentSizeChange={(_w, h) => (maxY.current = Math.max(0, h - 400))}
          contentContainerStyle={{ padding: 32, paddingBottom: 400 }}
        >
          <Text style={{ color: colors.text, fontSize: size, lineHeight: size * 1.5, textAlign: 'center' }}>{text}</Text>
        </ScrollView>
      </View>
    )
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12, maxWidth: 800, width: '100%', alignSelf: 'center' }}>
      <Stack.Screen options={{ title: 'Leitor com rolagem' }} />
      <Text style={{ color: colors.muted }}>
        Cola ou escreve um texto (sermão, leitura, letra). Depois toca em “Ler” e a rolagem automática começa ao iniciar.
      </Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Título (opcional)"
        placeholderTextColor={colors.muted}
        style={{ color: colors.text, backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 10, padding: 12, fontSize: 16 }}
      />
      <TextInput
        value={text}
        onChangeText={setText}
        multiline
        placeholder="Texto…"
        placeholderTextColor={colors.muted}
        style={{ color: colors.text, backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 10, padding: 12, fontSize: 16, minHeight: 240, textAlignVertical: 'top' }}
      />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Btn label="Guardar" onPress={save} flex={1} />
        <Btn label="Ler" on onPress={() => { y.current = 0; setReading(true) }} flex={2} />
      </View>
      {saved.length > 0 && <Text style={{ color: colors.primary, fontWeight: '700', marginTop: 8 }}>TEXTOS GUARDADOS</Text>}
      {saved.map((s) => (
        <View key={s.id} style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <Pressable
            onPress={() => { setTitle(s.title); setText(s.text) }}
            style={{ flex: 1, minHeight: 48, justifyContent: 'center', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface }}
          >
            <Text style={{ color: colors.text }}>{s.title}</Text>
          </Pressable>
          <Btn label="Apagar" onPress={() => persist(saved.filter((x) => x.id !== s.id))} />
        </View>
      ))}
    </ScrollView>
  )
}
