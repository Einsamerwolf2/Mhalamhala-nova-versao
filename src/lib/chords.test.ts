import { describe, expect, it } from 'vitest'
import { displayChord, parseChord, parseChordLine, preparePersonalChords, resolveStanzaChords, simplifyChord, stripChords, transposeChord } from './chords'
import { guitarShape } from './guitar'
import { chordNotes } from './keyboard'

describe('simplifyChord', () => {
  it('reduces to root and major/minor', () => {
    expect(simplifyChord('Am7')).toBe('Am')
    expect(simplifyChord('C9')).toBe('C')
    expect(simplifyChord('G/B')).toBe('G')
    expect(simplifyChord('Dsus4')).toBe('D')
    expect(simplifyChord('Cmaj7')).toBe('C')
    expect(simplifyChord('Bdim')).toBe('Bm')
    expect(simplifyChord('F#m7b5')).toBe('F#m')
  })
  it('simplifies before transposing and leaves full mode untouched', () => {
    expect(displayChord('Am7', 2, undefined, 'simple')).toBe('Bm')
    expect(displayChord('Am7', 2, undefined, 'full')).toBe('Bm7')
  })
})

describe('transposeChord', () => {
  it('keeps quality and extensions', () => {
    expect(transposeChord('Am7', 2)).toBe('Bm7')
    expect(transposeChord('Gsus4', 2)).toBe('Asus4')
    expect(transposeChord('Cmaj7', -1)).toBe('Bmaj7')
  })
  it('handles slash chords and accidentals', () => {
    expect(transposeChord('G/B', 2)).toBe('A/C#')
    expect(transposeChord('Bb', 2)).toBe('C')
    expect(transposeChord('D', 1, true)).toBe('Eb')
  })
  it('cycles back after 12 semitones and ignores non-chords', () => {
    expect(transposeChord('F#m', 12)).toBe('F#m')
    expect(transposeChord('Amen', 3)).toBe('Amen')
    expect(parseChord('xyz')).toBeNull()
  })
})

describe('parseChordLine', () => {
  it('places chords before the following text', () => {
    expect(parseChordLine('[G]Ha [D]nkhensa')).toEqual([
      { chord: 'G', text: 'Ha ' },
      { chord: 'D', text: 'nkhensa' },
    ])
    expect(parseChordLine('Plain')).toEqual([{ text: 'Plain' }])
    expect(stripChords('[G]Ha [D]nkhensa')).toBe('Ha nkhensa')
  })
})

describe('personal chords', () => {
  const stanza = { number: 1, lyrics: 'Example', chorded: '[C]Example', isRefrain: false }

  it('prefers personal chords and falls back to the catalogue', () => {
    expect(resolveStanzaChords(stanza, '[D]Example')).toBe('[D]Example')
    expect(resolveStanzaChords(stanza)).toBe('[C]Example')
  })

  it('preserves a personal choice to remove catalogue chords', () => {
    const result = preparePersonalChords([stanza], { '1': 'Example' })
    expect(result.chords).toEqual({ '1': 'Example' })
    expect(resolveStanzaChords(stanza, result.chords['1'])).toBe('Example')
  })

  it('rejects altered lyrics even if no chords remain', () => {
    expect(preparePersonalChords([stanza], { '1': 'Changed' }).invalidStanza).toBe(1)
  })
})

describe('instrument data', () => {
  it('uses open G shape', () => {
    expect(guitarShape('G')?.frets).toEqual([3, 2, 0, 0, 0, 3])
  })
  it('builds a barre shape for transposed chords', () => {
    expect(guitarShape('F')?.frets).toEqual([1, 3, 3, 2, 1, 1])
    expect(guitarShape('Bm')?.frets).toEqual([-1, 2, 4, 4, 3, 2])
  })
  it('lists chord tones for keyboard', () => {
    expect(chordNotes('Am')).toEqual([9, 0, 4])
    expect(chordNotes('G7')).toEqual([7, 11, 2, 5])
  })
})
