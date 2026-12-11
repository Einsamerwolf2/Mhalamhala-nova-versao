import type { BibleBook } from '../data/bibleBooks'

function normalize(value: string) {
  return value.trim().toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ')
}

export function searchBibleBooks(books: BibleBook[], query: string): { book: BibleBook; chapter?: number }[] {
  const search = normalize(query)
  if (!search) return books.map((book) => ({ book }))
  const match = search.match(/^(.*?)(?:\s+(\d+))?$/)
  if (!match) return []
  const name = match[1]
  const chapter = match[2] ? Number(match[2]) : undefined
  return books
    .filter((book) => normalize(book.name).includes(name) && (chapter === undefined || (chapter >= 1 && chapter <= book.chapters)))
    .map((book) => ({ book, chapter }))
}
