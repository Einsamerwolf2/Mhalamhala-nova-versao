import genesa from '../data/genesa.json'
import { normalize } from './search'

export interface BibleVerse {
  number: string
  text: string
}

export type BibleSection = { title: string } | { number: string; text: string; continuation?: boolean }

export function bibleChapter(book: string, chapter: number): BibleSection[] | undefined {
  if (book !== 'Genesa' || !Number.isInteger(chapter)) return undefined
  return genesa.find((item) => item.number === chapter)?.sections
}

export function chapterVerses(sections: BibleSection[]): BibleVerse[] {
  const verses: BibleVerse[] = []
  for (const section of sections) {
    if (!('number' in section)) continue
    const previous = verses[verses.length - 1]
    if (section.continuation && previous?.number === section.number) previous.text += ` ${section.text}`
    else verses.push({ number: section.number, text: section.text })
  }
  return verses
}

const index = genesa.flatMap((chapter) =>
  chapterVerses(chapter.sections).map((verse) => ({
    book: 'Genesa',
    chapter: chapter.number,
    ...verse,
    normalized: normalize(verse.text),
  })),
)

export function searchBibleText(query: string) {
  const q = normalize(query)
  if (!q) return []
  return index.filter((verse) => verse.normalized.includes(q))
}

export function bibleSelectionText(book: string, chapter: number, verses: BibleVerse[], selected: string[]): string {
  return verses.filter((verse) => selected.includes(verse.number))
    .map((verse) => `${book} ${chapter}:${verse.number} — ${verse.text}`)
    .join('\n\n')
}
