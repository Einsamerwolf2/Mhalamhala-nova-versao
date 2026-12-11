import type { Stanza } from './types'

const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
const SEMITONE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

export interface Chord {
  root: number
  quality: string
  bass?: number
  flat: boolean
}

const CHORD_RE = /^([A-G])([#b]?)([^/\s]*)(?:\/([A-G])([#b]?))?$/

function noteIndex(letter: string, acc: string): number {
  return (SEMITONE[letter] + (acc === '#' ? 1 : acc === 'b' ? -1 : 0) + 12) % 12
}

export function parseChord(text: string): Chord | null {
  const m = CHORD_RE.exec(text.trim())
  if (!m) return null
  const quality = m[3]
  if (!/^(m|min|maj|M|dim|aug|sus|add|\+|°|ø|\d|\(|\)|-|#|b)*$/.test(quality)) return null
  return {
    root: noteIndex(m[1], m[2]),
    quality,
    bass: m[4] ? noteIndex(m[4], m[5]) : undefined,
    flat: m[2] === 'b' || m[5] === 'b',
  }
}

export function noteName(index: number, flat: boolean): string {
  return (flat ? FLAT : SHARP)[((index % 12) + 12) % 12]
}

export function formatChord(c: Chord): string {
  const base = noteName(c.root, c.flat) + c.quality
  return c.bass === undefined ? base : `${base}/${noteName(c.bass, c.flat)}`
}

export function transposeChord(text: string, semitones: number, preferFlats?: boolean): string {
  const c = parseChord(text)
  if (!c) return text
  const flat = preferFlats ?? c.flat
  return formatChord({
    root: (c.root + semitones + 12 * 10) % 12,
    quality: c.quality,
    bass: c.bass === undefined ? undefined : (c.bass + semitones + 12 * 10) % 12,
    flat,
  })
}

export interface LineSegment {
  chord?: string
  text: string
}

// Lyrics carry chords inline as [G] markers placed before the word they sit on.
export function parseChordLine(line: string): LineSegment[] {
  const out: LineSegment[] = []
  const re = /\[([^\]]+)\]/g
  let last = 0
  let pending: string | undefined
  let m: RegExpExecArray | null
  while ((m = re.exec(line))) {
    if (m.index > last || pending) out.push({ chord: pending, text: line.slice(last, m.index) })
    pending = m[1]
    last = m.index + m[0].length
  }
  out.push({ chord: pending, text: line.slice(last) })
  return out.filter((s) => s.chord || s.text)
}

export function stripChords(text: string): string {
  return text.replace(/\[[^\]]+\]/g, '')
}

export function resolveStanzaChords(stanza: Stanza, personal?: string): string | undefined {
  return personal ?? stanza.chorded
}

export function preparePersonalChords(
  stanzas: Stanza[],
  texts: Record<string, string>,
): { chords: Record<string, string>; invalidStanza?: number } {
  const chords: Record<string, string> = {}
  for (const stanza of stanzas) {
    const text = texts[String(stanza.number)] ?? ''
    if (stripChords(text) !== stanza.lyrics) return { chords: {}, invalidStanza: stanza.number }
    if (/\[[^\]]+\]/.test(text) || (stanza.chorded !== undefined && text !== stanza.chorded)) {
      chords[String(stanza.number)] = text
    }
  }
  return { chords }
}

export type ChordMode = 'simple' | 'full'

// Simplified mode keeps only root + major/minor: Am7 -> Am, C9 -> C, G/B -> G, Dsus4 -> D, Bdim -> Bm.
export function simplifyChord(text: string): string {
  const c = parseChord(text)
  if (!c) return text
  const minor = /^(m(?!aj)|min|-|dim|°|ø)/.test(c.quality)
  return formatChord({ root: c.root, quality: minor ? 'm' : '', flat: c.flat })
}

export function displayChord(text: string, semitones: number, preferFlats: boolean | undefined, mode: ChordMode): string {
  return transposeChord(mode === 'simple' ? simplifyChord(text) : text, semitones, preferFlats)
}

export function transposeKey(key: string, semitones: number, preferFlats?: boolean): string {
  return transposeChord(key, semitones, preferFlats)
}
