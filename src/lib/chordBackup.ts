import { hymnById } from './catalogue'
import { stripChords } from './chords'
import type { UserChords } from './store'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

export function serializeChordBackup(chords: UserChords): string {
  return JSON.stringify({ format: 'mhalamhala-chords', version: 1, chords }, null, 2)
}

export function parseChordBackup(text: string): UserChords {
  const data: unknown = JSON.parse(text)
  if (!isRecord(data) || data.format !== 'mhalamhala-chords' || data.version !== 1 || !isRecord(data.chords)) {
    throw new Error('Formato de cópia de segurança inválido ou não suportado.')
  }
  const entries: [string, Record<string, string>][] = []
  for (const [id, value] of Object.entries(data.chords)) {
    const hymn = hymnById(id)
    if (!hymn || !isRecord(value) || Object.keys(value).length === 0) throw new Error(`Cântico ou cifras inválidos: ${id}.`)
    const stanzas: [string, string][] = []
    for (const [number, chorded] of Object.entries(value)) {
      const stanza = hymn.stanzas.find((s) => String(s.number) === number)
      if (!stanza || typeof chorded !== 'string' || stripChords(chorded) !== stanza.lyrics) {
        throw new Error(`Letra ou estrofe inválida no cântico ${hymn.number}.`)
      }
      stanzas.push([number, chorded])
    }
    entries.push([id, Object.fromEntries(stanzas)])
  }
  return Object.fromEntries(entries)
}

export function chordBackupConflicts(current: UserChords, incoming: UserChords): string[] {
  return Object.keys(incoming).filter((id) => Object.prototype.hasOwnProperty.call(current, id) &&
    (Object.keys(current[id]).length !== Object.keys(incoming[id]).length ||
      Object.entries(incoming[id]).some(([key, text]) => current[id][key] !== text)))
}
