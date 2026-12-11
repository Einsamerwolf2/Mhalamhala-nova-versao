import AsyncStorage from '@react-native-async-storage/async-storage'
import { createContext, createElement, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Alert, Pressable, Text, View, useColorScheme } from 'react-native'
import type { Settings } from './types'
import { parseLyricHighlights, updateLyricHighlights, type HighlightColor, type LyricHighlights } from './lyricHighlights'

const FAV_KEY = 'mhalamhala.favorites.v1'
const SET_KEY = 'mhalamhala.settings.v1'
const CHORDS_KEY = 'mhalamhala.chords.v1'
const RECENT_KEY = 'mhalamhala.recent.v1'
const LISTS_KEY = 'mhalamhala.setlists.v1'
const HIGHLIGHTS_KEY = 'mhalamhala.lyricHighlights.v1'
const BIBLE_HIGHLIGHTS_KEY = 'mhalamhala.bibleHighlights.v1'

// hymn id -> stanza number -> lyrics with [chord] markers, written by the user
export type UserChords = Record<string, Record<string, string>>
export interface Setlist { id: string; name: string; hymnIds: string[] }

export const defaultSettings: Settings = { theme: 'system', fontSize: 18, showChords: true, chordMode: 'simple', bibleView: 'list' }

async function read<T>(key: string, fallback: T): Promise<T> {
  const value = await AsyncStorage.getItem(key)
  return value ? (JSON.parse(value) as T) : fallback
}

export interface Palette {
  primary: string
  background: string
  surface: string
  text: string
  muted: string
  accent: string
  border: string
  dark: boolean
}

const light: Palette = { primary: '#087E79', background: '#F4F7F6', surface: '#FFFFFF', text: '#202B2A', muted: '#687572', accent: '#D4AA57', border: '#E1E9E6', dark: false }
const dark: Palette = { primary: '#35B6AA', background: '#101817', surface: '#1B2624', text: '#F1F5F3', muted: '#AAB8B3', accent: '#D4AA57', border: '#2A3835', dark: true }

interface Store {
  favorites: string[]
  toggleFavorite: (id: string) => void
  clearFavorites: () => void
  userChords: UserChords
  saveChords: (hymnId: string, stanzas: Record<string, string>) => void
  importChords: (chords: UserChords, replaceConflicts: boolean) => Promise<void>
  recent: string[]
  recordRecent: (id: string) => void
  setlists: Setlist[]
  createSetlist: (name: string) => string
  deleteSetlist: (id: string) => void
  updateSetlist: (id: string, hymnIds: string[]) => void
  lyricHighlights: LyricHighlights
  markLyrics: (hymnId: string, blocks: { key: string; text: string }[], color: HighlightColor | null) => Promise<void>
  bibleHighlights: LyricHighlights
  markBible: (chapterId: string, verses: { key: string; text: string }[], color: HighlightColor | null) => Promise<void>
  settings: Settings
  updateSettings: (patch: Partial<Settings>) => void
  colors: Palette
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>([])
  const [settings, setSettings] = useState<Settings>(defaultSettings)
  const [userChords, setUserChords] = useState<UserChords>({})
  const [recent, setRecent] = useState<string[]>([])
  const [setlists, setSetlists] = useState<Setlist[]>([])
  const [lyricHighlights, setLyricHighlights] = useState<LyricHighlights>({})
  const highlightsRef = useRef<LyricHighlights>({})
  const highlightWrites = useRef<Promise<void>>(Promise.resolve())
  const [bibleHighlights, setBibleHighlights] = useState<LyricHighlights>({})
  const bibleHighlightsRef = useRef<LyricHighlights>({})
  const bibleHighlightWrites = useRef<Promise<void>>(Promise.resolve())
  const [ready, setReady] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const system = useColorScheme()

  useEffect(() => {
    void Promise.all([
      read<string[]>(FAV_KEY, []),
      read<Settings>(SET_KEY, defaultSettings),
      read<UserChords>(CHORDS_KEY, {}),
      read<string[]>(RECENT_KEY, []),
      read<Setlist[]>(LISTS_KEY, []),
      read<unknown>(HIGHLIGHTS_KEY, {}),
      read<unknown>(BIBLE_HIGHLIGHTS_KEY, {}),
    ]).then(([f, s, c, r, lists, highlights, bibleMarks]) => {
      const parsedHighlights = parseLyricHighlights(highlights)
      const parsedBibleHighlights = parseLyricHighlights(bibleMarks)
      setFavorites(Array.isArray(f) ? [...new Set(f)] : [])
      setSettings({ ...defaultSettings, ...s })
      setUserChords(c && typeof c === 'object' ? c : {})
      setRecent(Array.isArray(r) ? r.filter((id) => typeof id === 'string').slice(0, 10) : [])
      setSetlists(Array.isArray(lists) ? lists.filter((list) => list && typeof list.id === 'string' && typeof list.name === 'string' && Array.isArray(list.hymnIds)) : [])
      setLyricHighlights(parsedHighlights)
      highlightsRef.current = parsedHighlights
      setBibleHighlights(parsedBibleHighlights)
      bibleHighlightsRef.current = parsedBibleHighlights
      setReady(true)
    }).catch(() => setLoadError(true))
  }, [loadAttempt])

  useEffect(() => {
    if (ready) void AsyncStorage.setItem(CHORDS_KEY, JSON.stringify(userChords)).catch(() => Alert.alert('Erro', 'Não foi possível guardar as cifras.'))
  }, [userChords, ready])

  useEffect(() => {
    if (ready) void AsyncStorage.setItem(FAV_KEY, JSON.stringify(favorites))
  }, [favorites, ready])
  useEffect(() => {
    if (ready) void AsyncStorage.setItem(SET_KEY, JSON.stringify(settings)).catch(() => Alert.alert('Erro', 'Não foi possível guardar as definições.'))
  }, [settings, ready])
  useEffect(() => {
    if (ready) void AsyncStorage.setItem(RECENT_KEY, JSON.stringify(recent)).catch(() => Alert.alert('Erro', 'Não foi possível guardar os cânticos recentes.'))
  }, [recent, ready])
  useEffect(() => {
    if (ready) void AsyncStorage.setItem(LISTS_KEY, JSON.stringify(setlists)).catch(() => Alert.alert('Erro', 'Não foi possível guardar as listas de culto.'))
  }, [setlists, ready])

  const toggleFavorite = useCallback(
    (id: string) => setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])),
    [],
  )
  const clearFavorites = useCallback(() => setFavorites([]), [])
  const saveChords = useCallback((hymnId: string, stanzas: Record<string, string>) => {
    setUserChords((c) => {
      const next = { ...c }
      if (Object.keys(stanzas).length) next[hymnId] = stanzas
      else delete next[hymnId]
      return next
    })
  }, [])
  const importChords = useCallback(async (chords: UserChords, replaceConflicts: boolean) => {
    const next = replaceConflicts ? { ...userChords, ...chords } : { ...chords, ...userChords }
    await AsyncStorage.setItem(CHORDS_KEY, JSON.stringify(next))
    setUserChords(next)
  }, [userChords])
  const recordRecent = useCallback((id: string) => setRecent((items) => [id, ...items.filter((item) => item !== id)].slice(0, 10)), [])
  const createSetlist = useCallback((name: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`
    setSetlists((lists) => [...lists, { id, name, hymnIds: [] }])
    return id
  }, [])
  const deleteSetlist = useCallback((id: string) => setSetlists((lists) => lists.filter((list) => list.id !== id)), [])
  const updateSetlist = useCallback((id: string, hymnIds: string[]) => {
    setSetlists((lists) => lists.map((list) => list.id === id ? { ...list, hymnIds } : list))
  }, [])
  const markLyrics = useCallback((hymnId: string, blocks: { key: string; text: string }[], color: HighlightColor | null) => {
    const write = highlightWrites.current.then(async () => {
      const next = updateLyricHighlights(highlightsRef.current, hymnId, blocks, color)
      await AsyncStorage.setItem(HIGHLIGHTS_KEY, JSON.stringify(next))
      highlightsRef.current = next
      setLyricHighlights(next)
    })
    // Keep later writes available after a failure; the caller receives the original rejection.
    highlightWrites.current = write.catch(() => {})
    return write
  }, [])
  const markBible = useCallback((chapterId: string, verses: { key: string; text: string }[], color: HighlightColor | null) => {
    const write = bibleHighlightWrites.current.then(async () => {
      const next = updateLyricHighlights(bibleHighlightsRef.current, chapterId, verses, color)
      await AsyncStorage.setItem(BIBLE_HIGHLIGHTS_KEY, JSON.stringify(next))
      bibleHighlightsRef.current = next
      setBibleHighlights(next)
    })
    bibleHighlightWrites.current = write.catch(() => {})
    return write
  }, [])
  const updateSettings = useCallback(
    (patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch })),
    [],
  )

  if (!ready && loadError) {
    return createElement(View, { style: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 } },
      createElement(Text, { style: { textAlign: 'center', marginBottom: 16 } }, 'Não foi possível ler os dados guardados. Tenta novamente.'),
      createElement(Pressable, { accessibilityRole: 'button', onPress: () => { setLoadError(false); setLoadAttempt((attempt) => attempt + 1) } },
        createElement(Text, null, 'Tentar novamente')))
  }
  if (!ready) return null
  const isDark = settings.theme === 'dark' || (settings.theme === 'system' && system === 'dark')
  return (
    <Ctx.Provider value={{ favorites, toggleFavorite, clearFavorites, userChords, saveChords, importChords, recent, recordRecent, setlists, createSetlist, deleteSetlist, updateSetlist, lyricHighlights, markLyrics, bibleHighlights, markBible, settings, updateSettings, colors: isDark ? dark : light }}>
      {children}
    </Ctx.Provider>
  )
}

export function useStore(): Store {
  const v = useContext(Ctx)
  if (!v) throw new Error('StoreProvider missing')
  return v
}
