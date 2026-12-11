import { describe, expect, it, vi } from 'vitest'
import { bibleChapter, bibleSelectionText, chapterVerses, searchBibleText } from './bibleText'

vi.mock('../data/levhitika.json', () => ({
  default: [{
    number: 1,
    sections: [
      { title: 'Título de exemplo' },
      { number: '1', text: 'Texto de exemplo para pesquisa.' },
      { number: '2', text: 'Outro texto de exemplo.' },
    ],
  }, {
    number: 1,
    sections: [{ number: '1', text: 'Conteúdo duplicado inacessível.' }],
  }],
}))

vi.mock('../data/eksoda.json', () => ({
  default: [{
    number: 1,
    sections: [
      { title: 'Título de exemplo' },
      { number: '1', text: 'Texto de exemplo para outro livro.' },
    ],
  }],
}))

describe('texto de Levhitika', () => {
  it('disponibiliza, pesquisa e partilha os versículos adicionados', () => {
    const sections = bibleChapter('Levhitika', 1)!
    const verses = chapterVerses(sections)
    expect(verses).toHaveLength(2)
    expect(bibleChapter('Levhitika', 2)).toBeUndefined()
    expect(searchBibleText('PARA PESQUISA')).toEqual([
      expect.objectContaining({ book: 'Levhitika', chapter: 1, number: '1', text: verses[0].text }),
    ])
    expect(searchBibleText('Conteúdo duplicado inacessível')).toEqual([])
    expect(bibleSelectionText('Levhitika', 1, verses, ['2', '1']))
      .toBe(`Levhitika 1:1 — ${verses[0].text}\n\nLevhitika 1:2 — ${verses[1].text}`)
  })

  it('usa o mesmo formato nos restantes livros', () => {
    const sections = bibleChapter('Eksoda', 1)!
    const verses = chapterVerses(sections)
    expect(verses).toEqual([{ number: '1', text: 'Texto de exemplo para outro livro.' }])
    expect(searchBibleText('outro livro')).toEqual([
      expect.objectContaining({ book: 'Eksoda', chapter: 1, number: '1' }),
    ])
    expect(bibleSelectionText('Eksoda', 1, verses, ['1']))
      .toBe('Eksoda 1:1 — Texto de exemplo para outro livro.')
  })
})
