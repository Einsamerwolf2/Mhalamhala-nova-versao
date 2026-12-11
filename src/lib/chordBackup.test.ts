import { describe, expect, it } from 'vitest'
import { catalogue } from './catalogue'
import { chordBackupConflicts, parseChordBackup, serializeChordBackup } from './chordBackup'

describe('chord backup', () => {
  const hymn = catalogue.hymns[0]
  const stanza = hymn.stanzas[0]
  const chords = { [hymn.id]: { [String(stanza.number)]: `[C]${stanza.lyrics}` } }

  it('round-trips personal chords', () => {
    expect(parseChordBackup(serializeChordBackup(chords))).toEqual(chords)
  })

  it('rejects altered lyrics and unknown hymns', () => {
    expect(() => parseChordBackup(serializeChordBackup({ [hymn.id]: { [String(stanza.number)]: '[C]different' } }))).toThrow()
    expect(() => parseChordBackup(serializeChordBackup({ 'unknown': { '1': '[C]text' } }))).toThrow()
  })

  it('identifies only conflicting existing hymns', () => {
    expect(chordBackupConflicts(chords, chords)).toEqual([])
    expect(chordBackupConflicts(chords, { [hymn.id]: { [String(stanza.number)]: `[D]${stanza.lyrics}` } })).toEqual([hymn.id])
    expect(chordBackupConflicts({}, chords)).toEqual([])
  })
})
