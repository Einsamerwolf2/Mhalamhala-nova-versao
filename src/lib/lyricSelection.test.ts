import { describe, expect, it } from 'vitest'
import { lyricShareMessage, selectedLyrics } from './lyricSelection'

describe('lyric selection', () => {
  it('shares exactly the selected characters with the app name', () => {
    const text = 'Primeira linha\nSegunda linha'
    expect(lyricShareMessage(selectedLyrics(text, 9, 22))).toBe('linha\nSegunda\n\nMhalamhala')
  })

  it('rejects empty or invalid ranges', () => {
    expect(selectedLyrics('abc', 1, 1)).toBe('')
    expect(selectedLyrics('abc', -1, 2)).toBe('')
    expect(selectedLyrics('abc', 1, 4)).toBe('')
  })
})
