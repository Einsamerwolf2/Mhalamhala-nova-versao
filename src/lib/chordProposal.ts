import type { Hymn } from './types'
import { parseChord, stripChords } from './chords'

export interface ChordProposal {
  format: 'mhalamhala-chord-proposal'
  version: 1
  hymnId: string
  number: number
  title: string
  key?: string
  author?: string
  stanzas: Record<string, string>
  sourceHash: string
}

function stableHash(text: string): string {
  let hash = 2166136261
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0).toString(16).padStart(8, '0')
}

export function hymnSourceHash(hymn: Hymn): string {
  return stableHash(hymn.stanzas.map((stanza) => stripChords(stanza.lyrics)).join('\n'))
}

export function createChordProposal(
  hymn: Hymn,
  stanzas: Record<string, string>,
  author?: string,
  key?: string,
): ChordProposal {
  return {
    format: 'mhalamhala-chord-proposal',
    version: 1,
    hymnId: hymn.id,
    number: hymn.number,
    title: hymn.title,
    ...(key ? { key } : {}),
    ...(author?.trim() ? { author: author.trim() } : {}),
    stanzas,
    sourceHash: hymnSourceHash(hymn),
  }
}

export function serializeChordProposal(proposal: ChordProposal): string {
  return JSON.stringify(proposal, null, 2)
}

export function parseChordProposal(text: string, hymn: Hymn): ChordProposal {
  const value: unknown = JSON.parse(text)
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Formato de proposta inválido.')
  }
  const proposal = value as Partial<ChordProposal>
  if (proposal.format !== 'mhalamhala-chord-proposal' || proposal.version !== 1) {
    throw new Error('Formato ou versão da proposta não suportada.')
  }
  if (proposal.hymnId !== hymn.id || proposal.number !== hymn.number) {
    throw new Error('A proposta pertence a outro cântico.')
  }
  if (proposal.sourceHash !== hymnSourceHash(hymn)) {
    throw new Error('A letra do cântico foi alterada. A proposta não pode ser revisada.')
  }
  if (!proposal.stanzas || typeof proposal.stanzas !== 'object' || Array.isArray(proposal.stanzas)) {
    throw new Error('Cifras da proposta inválidas.')
  }

  for (const stanza of hymn.stanzas) {
    const chorded = proposal.stanzas[String(stanza.number)]
    if (chorded === undefined) continue
    if (typeof chorded !== 'string' || stripChords(chorded) !== stanza.lyrics) {
      throw new Error(`Letra ou estrofe inválida no cântico ${hymn.number}.`)
    }
    for (const match of chorded.matchAll(/\[([^\]]+)\]/g)) {
      if (!parseChord(match[1])) {
        throw new Error(`Cifra inválida na estrofe ${stanza.number}: ${match[1]}.`)
      }
    }
  }
  return proposal as ChordProposal
}
