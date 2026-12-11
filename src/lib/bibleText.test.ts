import { describe, expect, it } from 'vitest'
import { bibleChapter, bibleSelectionText, chapterVerses, searchBibleText } from './bibleText'

describe('texto bíblico', () => {
  it('disponibiliza apenas os 50 capítulos de Genesa, com numeração contínua e intervalo preservado', () => {
    const counts = [31, 25, 24, 26, 32, 22, 24, 22, 29, 32, 32, 20, 18, 24, 21, 16, 27, 33, 38, 18, 34, 24, 20, 67, 34, 35, 46, 22, 35, 43, 55, 32, 20, 31, 29, 43, 36, 30, 23, 23, 57, 38, 34, 34, 28, 34, 31, 22, 33, 26]
    for (let chapter = 1; chapter <= 50; chapter++) {
      const sections = bibleChapter('Genesa', chapter)
      expect(sections).toBeDefined()
      const verses = chapterVerses(sections!)
      const numbers = verses.flatMap((verse) => {
        expect(verse.text.trim()).not.toBe('')
        const [start, end = start] = verse.number.split('-').map(Number)
        return Array.from({ length: end - start + 1 }, (_, index) => start + index)
      })
      expect(numbers).toEqual(Array.from({ length: counts[chapter - 1] }, (_, index) => index + 1))
    }
    expect(bibleChapter('Genesa', 51)).toBeUndefined()
    expect(bibleChapter('Eksoda', 1)).toBeUndefined()
    expect(chapterVerses(bibleChapter('Genesa', 24)!)).toContainEqual(expect.objectContaining({ number: '29-30' }))
  })

  it('preserva a continuação após um título e não confunde números no texto com versículos', () => {
    const sections = bibleChapter('Genesa', 2)!
    const index = sections.findIndex((section) => 'number' in section && section.number === '4')
    expect(sections[index + 1]).toHaveProperty('title')
    expect(sections[index + 2]).toMatchObject({ number: '4', continuation: true })
    expect(chapterVerses(sections).find((verse) => verse.number === '4')?.text).toContain('Siku HOSI')
    const verses = chapterVerses(bibleChapter('Genesa', 41)!)
    expect(verses.find((verse) => verse.number === '6')?.text).toContain("min'woko ya 7 ya koroni")
    expect(verses.find((verse) => verse.number === '7')?.text).toMatch(/^kutani yi mita/)
    expect(chapterVerses(bibleChapter('Genesa', 1)!).find((verse) => verse.number === '27')?.text.split('\n')).toHaveLength(3)
  })

  it('pesquisa texto sem distinguir maiúsculas ou acentos e partilha os versículos na ordem original', () => {
    const results = searchBibleText('eku sunguleni')
    expect(results).toEqual(expect.arrayContaining([expect.objectContaining({ book: 'Genesa', chapter: 1, number: '1' })]))
    expect(searchBibleText('   ')).toEqual([])
    const verses = chapterVerses(bibleChapter('Genesa', 1)!)
    const text = bibleSelectionText('Genesa', 1, verses, ['2', '1'])
    expect(text.indexOf('Genesa 1:1')).toBeLessThan(text.indexOf('Genesa 1:2'))
  })
})
