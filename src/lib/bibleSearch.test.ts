import { describe, expect, it } from 'vitest'
import { newTestamentBooks, oldTestamentBooks } from '../data/bibleBooks'
import { searchBibleBooks } from './bibleSearch'

describe('Bible book and chapter search', () => {
  it('matches book names regardless of case and whitespace', () => {
    expect(searchBibleBooks(newTestamentBooks, '  ii   yohane ').map(({ book }) => book.name)).toEqual(['II Yohane', 'III Yohane'])
  })

  it('returns a valid chapter and excludes chapters outside the book', () => {
    expect(searchBibleBooks(oldTestamentBooks, 'pisalema 150')).toEqual([{ book: oldTestamentBooks[18], chapter: 150 }])
    expect(searchBibleBooks(oldTestamentBooks, 'pisalema 151')).toEqual([])
    expect(searchBibleBooks(oldTestamentBooks, 'pisalema 0')).toEqual([])
  })

  it('does not present unavailable verse text as a match', () => {
    expect(searchBibleBooks(newTestamentBooks, 'palavras de um versículo')).toEqual([])
  })
})
