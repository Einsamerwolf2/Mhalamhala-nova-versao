import { describe, expect, it } from 'vitest'
import { newTestamentBooks, oldTestamentBooks } from './bibleBooks'

describe('Antigo Testamento', () => {
  it('contains the provided books and chapter counts', () => {
    expect(oldTestamentBooks).toHaveLength(39)
    expect(oldTestamentBooks.map((book) => book.chapters)).toEqual([
      50, 40, 27, 36, 34, 24, 21, 4, 31, 24, 22, 25, 29, 36, 10, 13, 10, 42,
      150, 31, 12, 8, 66, 52, 5, 48, 12, 14, 3, 9, 1, 4, 7, 3, 3, 3, 2, 14, 4,
    ])
    expect(oldTestamentBooks.reduce((total, book) => total + book.chapters, 0)).toBe(929)
  })

  describe('Novo Testamento', () => {
    it('contains the provided books and chapter counts', () => {
      expect(newTestamentBooks).toHaveLength(27)
      expect(newTestamentBooks.map((book) => book.name)).toEqual([
        'Matewu', 'Marka', 'Luka', 'Yohane', 'Mintirho', 'Varhoma', 'I Vakorinto', 'II Vakorinto',
        'Vagalatiya', 'Vaefesa', 'Vafilipiya', 'Vakolosa', 'I Vatesalonika', 'II Vatesalonika',
        'I Timotiya', 'II Timotiya', 'Tito', 'Filemoni', 'Vaheveru', 'Yakobo', 'I Petro', 'II Petro',
        'I Yohane', 'II Yohane', 'III Yohane', 'Yuda', 'Nhlavutelo',
      ])
      expect(newTestamentBooks.map((book) => book.chapters)).toEqual([
        28, 16, 24, 21, 28, 16, 16, 13, 6, 6, 4, 4, 5, 3, 6, 4, 3, 1, 13, 5, 5, 3, 5, 1, 1, 1, 22,
      ])
      expect(newTestamentBooks.reduce((total, book) => total + book.chapters, 0)).toBe(260)
    })
  })
})
