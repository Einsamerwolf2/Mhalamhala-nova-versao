import type { Hymn } from './types'

// Search-only normalisation; displayed text is never modified.
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export interface SearchEntry {
  hymn: Hymn
  title: string
  body: string
}

export function buildIndex(hymns: Hymn[]): SearchEntry[] {
  return hymns.map((hymn) => ({
    hymn,
    title: normalize(hymn.title),
    body: normalize(hymn.stanzas.map((s) => s.lyrics).join(' ')),
  }))
}

export interface Segment {
  text: string
  match: boolean
}

// Splits `text` around the first accent/case-insensitive match of `query`.
export function highlight(text: string, query: string): Segment[] {
  const q = normalize(query)
  if (!q) return [{ text, match: false }]
  let norm = ''
  const map: number[] = []
  for (let i = 0; i < text.length; i++) {
    const n = text[i].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    for (const c of n) {
      norm += c
      map.push(i)
    }
  }
  const at = norm.indexOf(q)
  if (at < 0) return [{ text, match: false }]
  const start = map[at]
  const end = map[at + q.length - 1] + 1
  return [
    { text: text.slice(0, start), match: false },
    { text: text.slice(start, end), match: true },
    { text: text.slice(end), match: false },
  ].filter((s) => s.text)
}

export function search(index: SearchEntry[], query: string): Hymn[] {
  const q = normalize(query)
  if (!q) return []
  const scored: { hymn: Hymn; score: number }[] = []
  for (const e of index) {
    let score = 0
    if (String(e.hymn.number) === q) score = 100
    else if (e.title === q) score = 90
    else if (e.title.startsWith(q)) score = 70
    else if (e.title.includes(q)) score = 60
    else if (e.body.includes(q)) score = 30
    if (score) scored.push({ hymn: e.hymn, score })
  }

  return scored
    .sort((a, b) => b.score - a.score || a.hymn.number - b.hymn.number)
    .map((s) => s.hymn)
}

export function searchHymnStart(index: SearchEntry[], query: string): Hymn[] {
  const q = normalize(query)
  if (!q) return index.map(({ hymn }) => hymn)
  return index
    .filter(({ hymn, title }) => String(hymn.number).startsWith(q) || title.startsWith(q))
    .map(({ hymn }) => hymn)
}
