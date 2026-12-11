import { describe, expect, it } from 'vitest'
import { newTestamentBooks, oldTestamentBooks } from './bibleBooks'
import otherBibleTexts from './otherBibleTexts.json'

describe('dados dos restantes livros bíblicos', () => {
  it('tem um espaço de dados para cada livro exceto Genesa e Levhitika', () => {
    const expected = [...oldTestamentBooks, ...newTestamentBooks]
      .map(({ name }) => name)
      .filter((name) => name !== 'Genesa' && name !== 'Levhitika')
      .sort()

    expect(Object.keys(otherBibleTexts).sort()).toEqual(expected)
  })
})
