import { parseChord } from './chords'

export interface GuitarShape {
  frets: number[] // low E to high E; -1 = muted, 0 = open
  baseFret: number // fret number shown at the top of the diagram
}

export const GUITAR_TUNING = ['E2', 'A2', 'D3', 'G3', 'B3', 'E4']

const OPEN: Record<string, number[]> = {
  C: [-1, 3, 2, 0, 1, 0],
  D: [-1, -1, 0, 2, 3, 2],
  E: [0, 2, 2, 1, 0, 0],
  G: [3, 2, 0, 0, 0, 3],
  A: [-1, 0, 2, 2, 2, 0],
  Am: [-1, 0, 2, 2, 1, 0],
  Dm: [-1, -1, 0, 2, 3, 1],
  Em: [0, 2, 2, 0, 0, 0],
  E7: [0, 2, 0, 1, 0, 0],
  A7: [-1, 0, 2, 0, 2, 0],
  D7: [-1, -1, 0, 2, 1, 2],
  G7: [3, 2, 0, 0, 0, 1],
  C7: [-1, 3, 2, 3, 1, 0],
  B7: [-1, 2, 1, 2, 0, 2],
  Cmaj7: [-1, 3, 2, 0, 0, 0],
  Fmaj7: [-1, -1, 3, 2, 1, 0],
  Dsus4: [-1, -1, 0, 2, 3, 3],
  Asus4: [-1, 0, 2, 2, 3, 0],
}

// Barre shapes relative to the barre fret; root on the low E (E-shape) or A string (A-shape).
const E_SHAPES: Record<string, number[]> = {
  '': [0, 2, 2, 1, 0, 0],
  m: [0, 2, 2, 0, 0, 0],
  '7': [0, 2, 0, 1, 0, 0],
  m7: [0, 2, 0, 0, 0, 0],
  maj7: [0, 2, 1, 1, 0, 0],
}
const A_SHAPES: Record<string, number[]> = {
  '': [-1, 0, 2, 2, 2, 0],
  m: [-1, 0, 2, 2, 1, 0],
  '7': [-1, 0, 2, 0, 2, 0],
  m7: [-1, 0, 2, 0, 1, 0],
  maj7: [-1, 0, 2, 1, 2, 0],
}

const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

export function guitarShape(chord: string): GuitarShape | null {
  const c = parseChord(chord)
  if (!c) return null
  const key = NAMES[c.root] + c.quality
  const open = OPEN[key]
  if (open) return { frets: open, baseFret: 1 }

  const q = c.quality === 'maj' ? '' : c.quality
  // Prefer the E-shape when the barre sits low on the neck, otherwise the A-shape.
  const eFret = (c.root - 4 + 12) % 12
  const aFret = (c.root - 9 + 12) % 12
  const candidates: { shape?: number[]; fret: number }[] = [
    { shape: E_SHAPES[q], fret: eFret || 12 },
    { shape: A_SHAPES[q], fret: aFret || 12 },
  ]
  const best = candidates.filter((x) => x.shape).sort((a, b) => a.fret - b.fret)[0]
  if (!best?.shape) return null
  return {
    frets: best.shape.map((f) => (f < 0 ? -1 : f + best.fret)),
    baseFret: best.fret,
  }
}
