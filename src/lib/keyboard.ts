import { parseChord } from './chords'

// Returns pitch classes (0 = C) in chord order, root first.
export function chordNotes(chord: string): number[] | null {
  const c = parseChord(chord)
  if (!c) return null
  const q = c.quality
  let third = 4
  if (/^(m|min|-)(?!aj)/.test(q) || /^dim/.test(q)) third = 3
  if (/^sus2/.test(q)) third = 2
  if (/^sus4?/.test(q)) third = 5
  let fifth = 7
  if (/^dim/.test(q)) fifth = 6
  if (/^(aug|\+)/.test(q)) fifth = 8
  const intervals = [0, third, fifth]
  if (/maj7|M7/.test(q)) intervals.push(11)
  else if (/^dim7/.test(q)) intervals.push(9)
  else if (/7/.test(q)) intervals.push(10)
  else if (/6/.test(q)) intervals.push(9)
  if (/add9|9/.test(q) && !/^sus2/.test(q)) intervals.push(2)
  const notes = intervals.map((i) => (c.root + i) % 12)
  if (c.bass !== undefined && !notes.includes(c.bass)) notes.unshift(c.bass)
  return notes
}
