import genesa from '../data/genesa.json'
import eksoda from '../data/eksoda.json'
import levhitika from '../data/levhitika.json'
import tinhlayo from '../data/tinhlayo.json'
import duteronoma from '../data/duteronoma.json'
import yoxuwa from '../data/yoxuwa.json'
import vaavanyisi from '../data/vaavanyisi.json'
import rhuti from '../data/rhuti.json'
import isamiele from '../data/isamiele.json'
import iisamiele from '../data/iisamiele.json'
import iTihosi from '../data/iTihosi.json'
import iiTihosi from '../data/iiTihosi.json'
import esaya from '../data/esaya.json'
import ezekiele from '../data/ezekiele.json'
import daniele from '../data/daniele.json'
import estere from '../data/estere.json'
import ezra from '../data/ezra.json'
import iTikronika from '../data/i_tikronika.json'
import iiTikronika from '../data/ii_tikronika.json'
import mudyondzisi from '../data/mudyondzisi.json'
import nehemiya from '../data/nehemiya.json'
import pisalema from '../data/pisalema.json'
import risimuRaTinsimu from '../data/risimu_ra_tinsimu.json'
import swirilo from '../data/swirilo.json'
import swivuriso from '../data/swivuriso.json'
import yeremiya from '../data/yeremiya.json'
import yobo from '../data/yobo.json'
import otherBibleTexts from '../data/otherBibleTexts.json'
import { newTestamentBooks, oldTestamentBooks } from '../data/bibleBooks'
import { normalize } from './search'

export interface BibleVerse {
  number: string
  text: string
  translation?: string
}

export type BibleSection =
  | { title: string }
  | { number: string; text: string; continuation?: boolean; translation?: string }

type BibleChapter = { number: number; sections: BibleSection[]; partial?: boolean }

const textByBook: Partial<Record<string, BibleChapter[]>> = {
  ...otherBibleTexts,
  Yoxuwa: yoxuwa,
  Vaavanyisi: vaavanyisi,
  Rhuti: rhuti,
  'I Samiele': isamiele,
  'II Samiele': iisamiele,
  'I Tihosi': iTihosi,
  'II Tihosi': iiTihosi,
  Genesa: genesa,
  Eksoda: eksoda,
  Levhitika: levhitika,
  Tinhlayo: tinhlayo,
  Duteronoma: duteronoma,
  Esaya: esaya,
  Ezekiele: ezekiele,
  Daniele: daniele,
  Estere: estere,
  Ezra: ezra,
  'I Tikronika': iTikronika,
  'II Tikronika': iiTikronika,
  Mudyondzisi: mudyondzisi,
  Nehemiya: nehemiya,
  Pisalema: pisalema,
  'Risimu ra Tinsimu': risimuRaTinsimu,
  Swirilo: swirilo,
  Swivuriso: swivuriso,
  Yeremiya: yeremiya,
  Yobo: yobo,
}

const books = [...oldTestamentBooks, ...newTestamentBooks].map(({ name }) => ({
  name,
  chapters: textByBook[name] ?? [],
}))

export function bibleChapter(book: string, chapter: number): BibleSection[] | undefined {
  if (!Number.isInteger(chapter)) return undefined
  const sections = books.find((item) => item.name === book)?.chapters.find((item) => item.number === chapter)?.sections
  return sections?.length ? sections : undefined
}

export function isBibleChapterPartial(book: string, chapter: number): boolean {
  return books.find((item) => item.name === book)?.chapters.find((item) => item.number === chapter)?.partial === true
}

export function chapterVerses(sections: BibleSection[]): BibleVerse[] {
  const verses: BibleVerse[] = []
  for (const section of sections) {
    if (!('number' in section)) continue
    const previous = verses[verses.length - 1]
    if (section.continuation && previous?.number === section.number) {
      previous.text += ` ${section.text}`
      if (section.translation) previous.translation = [previous.translation, section.translation].filter(Boolean).join(' ')
    } else {
      verses.push({
        number: section.number,
        text: section.text,
        ...(section.translation ? { translation: section.translation } : {}),
      })
    }
  }
  return verses
}

const buildBibleIndex = () => books.flatMap(({ name, chapters }) =>
  chapters.filter((chapter) => chapters.find((item) => item.number === chapter.number) === chapter).flatMap((chapter) =>
    chapterVerses(chapter.sections).map((verse) => ({
      book: name,
      chapter: chapter.number,
      ...verse,
      normalized: normalize(verse.text),
    })),
  ),
)

let index: ReturnType<typeof buildBibleIndex> | undefined

export function searchBibleText(query: string, limit = Infinity) {
  if (limit !== Infinity && (!Number.isInteger(limit) || limit < 1)) throw new RangeError('O limite de resultados deve ser um inteiro positivo.')
  const q = normalize(query)
  if (!q) return []
  index ??= buildBibleIndex()
  const results: typeof index = []
  for (const verse of index) {
    if (verse.normalized.includes(q)) {
      results.push(verse)
      if (results.length === limit) break
    }
  }
  return results
}

export function bibleSelectionText(book: string, chapter: number, verses: BibleVerse[], selected: string[]): string {
  return verses.filter((verse) => selected.includes(verse.number))
    .map((verse) => `${book} ${chapter}:${verse.number} — ${verse.text}`)
    .join('\n\n')
}
