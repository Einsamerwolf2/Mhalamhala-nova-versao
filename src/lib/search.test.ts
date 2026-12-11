import { describe, expect, it } from 'vitest'
import { buildIndex, highlight, search, searchHymnStart } from './search'
import type { Hymn } from './types'

const mk = (number: number, title: string, lyrics: string): Hymn => ({
  id: `hymn-${number}`,
  number,
  title,
  reviewStatus: 'pending',
  references: [],
  stanzas: [{ number: 1, lyrics, isRefrain: false }],
})

const index = buildIndex([
  mk(1, 'Bayete! Hosi', 'Ha nkhensa Yesu'),
  mk(12, 'Dzunisani', 'Bayete hosi'),
  mk(2, 'Xin’wana', 'Yesu a hi rhandza'),
])

describe('search', () => {
  it('finds by exact number first', () => {
    expect(search(index, '12')[0].number).toBe(12)
  })
  it('finds by title, case and spacing insensitive', () => {
    expect(search(index, '  BAYETE  ')[0].number).toBe(1)
  })
  it('finds by lyrics and ranks titles above lyrics', () => {
    expect(search(index, 'bayete').map((h) => h.number)).toEqual([1, 12])
    expect(search(index, 'rhandza').map((h) => h.number)).toEqual([2])
  })
  it('returns nothing for empty query', () => {
    expect(search(index, '   ')).toEqual([])
  })
  it('highlights ignoring accents and case', () => {
    expect(highlight('Ndzi tsakile Hosi', 'HOSI')).toEqual([
      { text: 'Ndzi tsakile ', match: false },
      { text: 'Hosi', match: true },
    ])
    expect(highlight('Mukhuva', 'x')).toEqual([{ text: 'Mukhuva', match: false }])
  })
  it('filters quickly by number or the beginning of a title, not lyrics', () => {
    expect(searchHymnStart(index, '1').map((h) => h.number)).toEqual([1, 12])
    expect(searchHymnStart(index, '  BAYETE ').map((h) => h.number)).toEqual([1])
    expect(searchHymnStart(index, 'rhandza')).toEqual([])
  })
})
