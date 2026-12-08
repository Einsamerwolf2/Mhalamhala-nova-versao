import { Platform } from 'react-native'

export type ProjectorPayload = {
  title?: string
  text?: string
  blank?: boolean
  fontSize?: number
  theme?: 'teal' | 'dark' | 'light'
}

const CHANNEL = 'mhalamhala-projector'
const LAST_KEY = 'mhalamhala.projector.last'

// Desktop tools (projector, reader) live in the web/PWA build, which is what Windows uses
export const isDesktop = () => Platform.OS === 'web' && typeof window !== 'undefined'

export function sendToProjector(p: ProjectorPayload) {
  if (!isDesktop()) return
  localStorage.setItem(LAST_KEY, JSON.stringify(p))
  const ch = new BroadcastChannel(CHANNEL)
  ch.postMessage(p)
  ch.close()
}

export function lastProjectorPayload(): ProjectorPayload | undefined {
  const v = isDesktop() ? localStorage.getItem(LAST_KEY) : null
  return v ? (JSON.parse(v) as ProjectorPayload) : undefined
}

export function listenProjector(cb: (p: ProjectorPayload) => void) {
  const ch = new BroadcastChannel(CHANNEL)
  ch.onmessage = (e) => cb(e.data as ProjectorPayload)
  return () => ch.close()
}

type ScreenInfo = { isPrimary: boolean; availLeft: number; availTop: number; availWidth: number; availHeight: number }

// Opens the projector window, placing it on a second screen when the browser allows it
export async function openProjectorWindow(): Promise<{ external: boolean; blocked: boolean }> {
  let features = 'popup=yes,width=960,height=540'
  let external = false
  try {
    const details = await (window as unknown as { getScreenDetails?: () => Promise<{ screens: ScreenInfo[] }> }).getScreenDetails?.()
    const ext = details?.screens.find((s) => !s.isPrimary)
    if (ext) {
      external = true
      features = `popup=yes,left=${ext.availLeft},top=${ext.availTop},width=${ext.availWidth},height=${ext.availHeight}`
    }
  } catch {
    // Permission denied or unsupported: fall back to a normal popup the user can drag
  }
  const win = window.open('/projector-view', 'mhalamhala-projector', features)
  return { external, blocked: !win }
}

export function closeProjectorWindow() {
  window.open('', 'mhalamhala-projector')?.close()
}
