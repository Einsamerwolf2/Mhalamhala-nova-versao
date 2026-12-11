import { describe, expect, it } from 'vitest'
import { parseLyricHighlights, selectedBlockText, updateLyricHighlights } from './lyricHighlights'

describe('lyric highlights', () => {
  const blocks = [{ key: '0:0', text: 'Primeira' }, { key: '1:0', text: 'Segunda' }]
  it('saves and removes selected blocks without changing other hymns', () => {
    const first = updateLyricHighlights({}, 'a', blocks, 'rosa')
    const both = updateLyricHighlights(first, 'b', [blocks[0]], 'azul')
    const result = updateLyricHighlights(both, 'a', [blocks[0]], null)
    expect(result).toEqual({ a: { '1:0': { text: 'Segunda', color: 'rosa' } }, b: { '0:0': { text: 'Primeira', color: 'azul' } } })
    expect(updateLyricHighlights(result, 'a', [blocks[1]], null)).toEqual({ b: both.b })
  })

  it('orders selected text by its position, not selection order', () => {
    expect(selectedBlockText(blocks, ['1:0', '0:0'])).toBe('Primeira\n\nSegunda')
  })

  it('rejects invalid stored colors and accepts saved highlights', () => {
    const saved = updateLyricHighlights({}, 'a', blocks, 'preto')
    expect(parseLyricHighlights(JSON.parse(JSON.stringify(saved)))).toEqual(saved)
    expect(() => parseLyricHighlights({ a: { '0:0': { text: 'x', color: 'other' } } })).toThrow()
  })
})
