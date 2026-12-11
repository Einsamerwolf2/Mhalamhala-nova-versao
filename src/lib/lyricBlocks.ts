import type { Stanza } from './types'

export interface LyricBlock {
  text: string
  chorded?: string
  isRefrain: boolean
}

export function lyricBlocks(hymnId: string, stanza: Stanza): LyricBlock[] {
  if (stanza.isRefrain) return [{ text: stanza.lyrics, chorded: stanza.chorded, isRefrain: true }]
  const lines = stanza.lyrics.split('\n')
  const chordLines = stanza.chorded?.split('\n')
  const explicit = lines.findIndex((line) => /^\s*\(\s*vuyelelo\b/i.test(line))
  const hymn7 = hymnId === 'hymn-007' && stanza.number === 1
    ? lines.findIndex((line) => /bayet.*bayet.*bayet/i.test(line))
    : -1
  const start = hymn7 >= 0 ? hymn7 : explicit
  if (start < 0) return [{ text: stanza.lyrics, chorded: stanza.chorded, isRefrain: false }]
  const block = (from: number, to: number, isRefrain: boolean): LyricBlock => ({
    text: lines.slice(from, to).join('\n'),
    chorded: chordLines?.slice(from, to).join('\n'),
    isRefrain,
  })
  return start === 0 ? [block(0, lines.length, true)] : [block(0, start, false), block(start, lines.length, true)]
}
