import data from '../data/catalogue.json'
import { buildIndex } from './search'
import type { Catalogue, Hymn } from './types'

// Chords appear only when the catalogue carries verified chorded stanzas; none are invented.
export const catalogue = data as unknown as Catalogue
const hymns: Hymn[] = catalogue.hymns
export const searchIndex = buildIndex(hymns)
export const hymnById = (id: string) => hymns.find((h) => h.id === id)
export const neighbours = (id: string) => {
  const i = hymns.findIndex((h) => h.id === id)
  return { prev: i > 0 ? hymns[i - 1] : undefined, next: i >= 0 ? hymns[i + 1] : undefined }
}
