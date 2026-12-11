import { describe, expect, it } from 'vitest'
import { lyricBlocks } from './lyricBlocks'
import type { Stanza } from './types'

const stanza = (lyrics: string, chorded?: string): Stanza => ({ number: 1, lyrics, chorded, isRefrain: false })

describe('lyric blocks', () => {
  it('marks the requested repeated Bayet as the start of hymn 7 chorus', () => {
    const blocks = lyricBlocks('hymn-007', stanza("Bayete Imanuel,\nRa hlamula:\n'Bayet'! 'Bayet'! 'Bayet'!\n(vuyelelo bya vavasati:)\nImanuel!"))
    expect(blocks.map((b) => b.isRefrain)).toEqual([false, true])
    expect(blocks[1].text.startsWith("'Bayet'!")).toBe(true)
  })

  it('marks explicit refrain instructions and keeps chord lines aligned', () => {
    const blocks = lyricBlocks('another', stanza('Verse.\n(vuyelelo bya vavasati:)\nRefrain.', '[C]Verse.\n(vuyelelo bya vavasati:)\n[G]Refrain.'))
    expect(blocks).toEqual([
      { text: 'Verse.', chorded: '[C]Verse.', isRefrain: false },
      { text: '(vuyelelo bya vavasati:)\nRefrain.', chorded: '(vuyelelo bya vavasati:)\n[G]Refrain.', isRefrain: true },
    ])
  })

  it('does not assume that ordinary punctuation marks a refrain', () => {
    expect(lyricBlocks('another', stanza('First sentence.\nSecond sentence.'))).toEqual([
      { text: 'First sentence.\nSecond sentence.', chorded: undefined, isRefrain: false },
    ])
  })
})
