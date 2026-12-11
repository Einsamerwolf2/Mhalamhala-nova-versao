export const highlightColors = {
  amarelo: { background: '#FFF29B', text: '#202020' },
  azul: { background: '#9FD1FA', text: '#202020' },
  preto: { background: '#202124', text: '#FFFFFF' },
  castanho: { background: '#86522E', text: '#FFFFFF' },
  rosa: { background: '#F6B5D2', text: '#202020' },
} as const

export type HighlightColor = keyof typeof highlightColors
export interface HighlightedBlock { text: string; color: HighlightColor }
export type LyricHighlights = Record<string, Record<string, HighlightedBlock>>

export function updateLyricHighlights(
  highlights: LyricHighlights,
  hymnId: string,
  blocks: { key: string; text: string }[],
  color: HighlightColor | null,
): LyricHighlights {
  const hymn = { ...highlights[hymnId] }
  for (const block of blocks) {
    if (color === null) delete hymn[block.key]
    else hymn[block.key] = { text: block.text, color }
  }
  const result = { ...highlights }
  if (Object.keys(hymn).length) result[hymnId] = hymn
  else delete result[hymnId]
  return result
}

export function selectedBlockText(blocks: { key: string; text: string }[], selected: string[]): string {
  return blocks.filter((block) => selected.includes(block.key)).map((block) => block.text).join('\n\n')
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function isHighlightColor(value: unknown): value is HighlightColor {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(highlightColors, value)
}

export function parseLyricHighlights(value: unknown): LyricHighlights {
  if (!isRecord(value)) throw new Error('Marcações inválidas.')
  const hymns: [string, Record<string, HighlightedBlock>][] = []
  for (const [id, hymn] of Object.entries(value)) {
    if (!isRecord(hymn)) throw new Error('Marcações inválidas.')
    const blocks: [string, HighlightedBlock][] = []
    for (const [key, block] of Object.entries(hymn)) {
      if (!isRecord(block) || typeof block.text !== 'string' || !isHighlightColor(block.color)) throw new Error('Marcações inválidas.')
      blocks.push([key, { text: block.text, color: block.color }])
    }
    hymns.push([id, Object.fromEntries(blocks)])
  }
  return Object.fromEntries(hymns)
}
