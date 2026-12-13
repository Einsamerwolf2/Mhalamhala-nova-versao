import { describe, expect, it } from 'vitest'
import { newTestamentBooks, oldTestamentBooks } from './bibleBooks'
import otherBibleTexts from './otherBibleTexts.json'

describe('dados dos restantes livros bíblicos', () => {
  it('tem um espaço de dados para cada livro sem ficheiro próprio', () => {
    const separateFiles = [
      'Genesa', 'Eksoda', 'Levhitika', 'Tinhlayo', 'Duteronoma',
      'Yoxuwa', 'Vaavanyisi', 'Rhuti', 'I Samiele', 'II Samiele', 'I Tihosi', 'II Tihosi',
    ]
    const expected = [...oldTestamentBooks, ...newTestamentBooks]
      .map(({ name }) => name)
      .filter((name) => !separateFiles.includes(name))
      .sort()

    expect(Object.keys(otherBibleTexts).sort()).toEqual(expected)
  })
})
