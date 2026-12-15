import { describe, expect, it } from 'vitest'
import { bibleChapter, bibleSelectionText, chapterVerses, isBibleChapterPartial, searchBibleText } from './bibleText'

describe('texto bíblico', () => {
  it('disponibiliza os 50 capítulos de Genesa, com numeração contínua e intervalo preservado', () => {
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
    expect(chapterVerses(bibleChapter('Genesa', 24)!)).toContainEqual(expect.objectContaining({ number: '29-30' }))
  })

  it('disponibiliza os capítulos fornecidos para os outros livros e integra-os na pesquisa e partilha', () => {
    for (const [book, lastChapter] of [['Eksoda', 40], ['Levhitika', 27], ['Tinhlayo', 36], ['Duteronoma', 34]] as const) {
      const sections = bibleChapter(book, 1)
      expect(sections).toBeDefined()
      const verses = chapterVerses(sections!)
      expect(verses.length).toBeGreaterThan(0)
      expect(searchBibleText(verses[0].text)).toEqual(expect.arrayContaining([
        expect.objectContaining({ book, chapter: 1, number: verses[0].number }),
      ]))
      expect(bibleSelectionText(book, 1, verses, [verses[0].number]))
        .toContain(`${book} 1:${verses[0].number}`)
      for (let chapter = 1; chapter <= lastChapter; chapter++) {
        const sections = bibleChapter(book, chapter)
        expect(sections).toBeDefined()
        expect(chapterVerses(sections!).length).toBeGreaterThan(0)
      }
      expect(bibleChapter(book, lastChapter + 1)).toBeUndefined()
    }
  })

  it('disponibiliza e pesquisa o capítulo 2 de Levhitika', () => {
    const verses = chapterVerses(bibleChapter('Levhitika', 2)!)
    expect(verses.map(({ number }) => number)).toEqual(
      Array.from({ length: 16 }, (_, index) => String(index + 1)),
    )
    expect(searchBibleText(verses[0].text)).toEqual(expect.arrayContaining([
      expect.objectContaining({ book: 'Levhitika', chapter: 2, number: '1' }),
    ]))
  })

  it('integra os novos textos bíblicos na leitura, pesquisa e partilha', () => {
    const newBooks = [
      ['Yoxuwa', 24],
      ['Vaavanyisi', 21],
      ['Rhuti', 4],
      ['I Samiele', 31],
      ['II Samiele', 24],
      ['I Tihosi', 22],
      ['II Tihosi', 25],
    ] as const
    for (const [book, lastChapter] of newBooks) {
      const sections = bibleChapter(book, 1)
      expect(sections, `${book} 1`).toBeDefined()
      const verses = chapterVerses(sections!)
      expect(verses.length, `${book} 1 verses`).toBeGreaterThan(0)
      expect(verses.every((verse) => verse.text.trim().length > 0), `${book} 1 text`).toBe(true)
      expect(searchBibleText(verses[0].text)).toEqual(expect.arrayContaining([
        expect.objectContaining({ book, chapter: 1, number: verses[0].number }),
      ]))
      expect(bibleSelectionText(book, 1, verses, [verses[0].number]))
        .toContain(`${book} 1:${verses[0].number}`)
      for (let chapter = 1; chapter <= lastChapter; chapter++) {
        const chapterSections = bibleChapter(book, chapter)
        expect(chapterSections, `${book} ${chapter}`).toBeDefined()
        expect(chapterVerses(chapterSections!).length, `${book} ${chapter} verses`).toBeGreaterThan(0)
      }
      expect(bibleChapter(book, lastChapter + 1)).toBeUndefined()
    }

    const chapter14Numbers = chapterVerses(bibleChapter('I Tihosi', 14)!).flatMap(({ number }) => {
      const [start, end = start] = number.split('-').map(Number)
      return Array.from({ length: end - start + 1 }, (_, index) => start + index)
    })
    expect(chapter14Numbers).toEqual(Array.from({ length: 31 }, (_, index) => index + 1))
    expect(isBibleChapterPartial('I Samiele', 1)).toBe(false)
    expect(isBibleChapterPartial('II Samiele', 1)).toBe(false)
  })

  it('integra os 13 livros novos e mantém indisponíveis os capítulos sem texto', () => {
    const newBooks = [
      ['Esaya', 66],
      ['Estere', 10],
      ['Ezra', 10],
      ['I Tikronika', 29],
      ['II Tikronika', 36],
      ['Mudyondzisi', 12],
      ['Nehemiya', 13],
      ['Pisalema', 150],
      ['Risimu ra Tinsimu', 8],
      ['Swirilo', 5],
      ['Swivuriso', 31],
      ['Yeremiya', 52],
      ['Yobo', 42],
    ] as const
    for (const [book, lastChapter] of newBooks) {
      const sections = bibleChapter(book, 1)
      expect(sections, `${book} 1`).toBeDefined()
      expect(chapterVerses(sections!).length, `${book} 1 verses`).toBeGreaterThan(0)
      expect(searchBibleText(chapterVerses(sections!)[0].text)).toEqual(expect.arrayContaining([
        expect.objectContaining({ book, chapter: 1 }),
      ]))
      expect(bibleChapter(book, lastChapter), `${book} ${lastChapter}`).toBeDefined()
    }
    expect(bibleChapter('Yeremiya', 25)).toBeUndefined()
    expect(bibleChapter('Yobo', 37)).toBeUndefined()
  })

  it('preserva traduções opcionais abaixo do texto do versículo', () => {
    expect(chapterVerses([
      { number: '1', text: 'Texto original.', translation: 'Texto traduzido.' },
      { number: '1', text: 'Continuação.', continuation: true, translation: 'Continuação traduzida.', },
    ])).toEqual([
      { number: '1', text: 'Texto original. Continuação.', translation: 'Texto traduzido. Continuação traduzida.' },
    ])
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

  it('limita resultados de pesquisa preservando a ordem e deteta mais de 50 correspondências', () => {
    const all = searchBibleText('a')
    expect(all.length).toBeGreaterThan(51)
    expect(searchBibleText('a', 51)).toEqual(all.slice(0, 51))
    expect(searchBibleText('eku sunguleni', 51)).toEqual(searchBibleText('eku sunguleni'))
    expect(() => searchBibleText('a', 0)).toThrow(RangeError)
  })

  it('inclui apenas os versículos selecionados, pela ordem do capítulo, incluindo continuações', () => {
    const verses = chapterVerses(bibleChapter('Genesa', 2)!)
    const four = verses.find((verse) => verse.number === '4')!
    const six = verses.find((verse) => verse.number === '6')!
    expect(bibleSelectionText('Genesa', 2, verses, ['6', '4']))
      .toBe(`Genesa 2:4 — ${four.text}\n\nGenesa 2:6 — ${six.text}`)
    expect(bibleSelectionText('Genesa', 2, verses, ['6']))
      .toBe(`Genesa 2:6 — ${six.text}`)
  })
})
