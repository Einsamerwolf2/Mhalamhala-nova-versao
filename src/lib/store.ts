import AsyncStorage from '@react-native-async-storage/async-storage'
import { createContext, createElement, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { useColorScheme } from 'react-native'
import type { Settings } from './types'

const FAV_KEY = 'mhalamhala.favorites.v1'
const SET_KEY = 'mhalamhala.settings.v1'
const CHORDS_KEY = 'mhalamhala.chords.v1'

// hymn id -> stanza number -> lyrics with [chord] markers, written by the user
export type UserChords = Record<string, Record<string, string>>

export const defaultSettings: Settings = { theme: 'system', fontSize: 18, showChords: true, chordMode: 'simple' }

async function read<T>(key: string, fallback: T): Promise<T> {
  try {
    const value = await AsyncStorage.getItem(key)
    return value ? (JSON.parse(value) as T) : fallback
  } catch {
    return fallback
  }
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
  settings: Settings
  updateSettings: (patch: Partial<Settings>) => void
  colors: Palette
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>([])
  const [settings, setSettings] = useState<Settings>(defaultSettings)
  const [userChords, setUserChords] = useState<UserChords>({})
  const [ready, setReady] = useState(false)
  const system = useColorScheme()

  useEffect(() => {
    void Promise.all([
      read<string[]>(FAV_KEY, []),
      read<Settings>(SET_KEY, defaultSettings),
      read<UserChords>(CHORDS_KEY, {}),
    ]).then(([f, s, c]) => {
      setFavorites(Array.isArray(f) ? [...new Set(f)] : [])
      setSettings({ ...defaultSettings, ...s })
      setUserChords(c && typeof c === 'object' ? c : {})
      setReady(true)
    })
  }, [])

  useEffect(() => {
    if (ready) void AsyncStorage.setItem(CHORDS_KEY, JSON.stringify(userChords))
  }, [userChords, ready])

  useEffect(() => {
    if (ready) void AsyncStorage.setItem(FAV_KEY, JSON.stringify(favorites))
  }, [favorites, ready])
  useEffect(() => {
    if (ready) void AsyncStorage.setItem(SET_KEY, JSON.stringify(settings))
  }, [settings, ready])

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
  const updateSettings = useCallback(
    (patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch })),
    [],
  )

  if (!ready) return null
  const isDark = settings.theme === 'dark' || (settings.theme === 'system' && system === 'dark')
  return createElement(
    Ctx.Provider,
    { value: { favorites, toggleFavorite, clearFavorites, userChords, saveChords, settings, updateSettings, colors: isDark ? dark : light } },
    children,
  )
}

export function useStore(): Store {
  const v = useContext(Ctx)
  if (!v) throw new Error('StoreProvider missing')
  return v
}
