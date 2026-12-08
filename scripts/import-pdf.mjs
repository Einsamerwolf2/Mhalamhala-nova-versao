// Builds the catalogue from the positioned PDF items (see pdf-items.mjs).
// Text is copied verbatim; anything ambiguous goes to the report instead of being guessed.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

const [itemsPath, catalogueOut, reportOut] = process.argv.slice(2)
const pages = JSON.parse(readFileSync(itemsPath, 'utf8'))

const issues = []
const issue = (page, msg) => issues.push({ page, msg })

const SECTION_LANG = [
  [/HINOS EM PORTUGU/i, 'pt'],
  [/COROS PORTUGUESES/i, 'pt'],
  [/TIKORUSI/i, 'ts'], // Tsonga choruses
  [/English/i, 'en'],
]
// Hymns whose language differs from their section ("number:title" -> language)
const LANG_FIXES = {
  '145:Ya Pfuriwa Yindlu, ya Hosi': 'ts',
  '146:Xewani Vafundzisi': 'ts',
  '147:Risimu ra ku Tekana': 'ts',
  '190:If you Believe and I Believe': 'en',
}
const IGNORED_HEADINGS = /^(MHALAMHALA|YA|EVANGELI|Carlos Silva|[IVX]+)$/
const isDigits = (s) => /^\d+$/.test(s.trim())

const hymns = []
let cur = null
let stanza = null
let section = null
let language = 'ts'
let pendingSection = []

// Printed numbers that are evident typos in the PDF (page + printed number -> corrected number)
const NUMBER_FIXES = { '40:36': 38 }

const startHymn = (number, title, page) => {
  const fixed = NUMBER_FIXES[`${page}:${number}`]
  const printedNumber = fixed ? number : undefined
  if (fixed) number = fixed
  if (pendingSection.length) {
    section = pendingSection.join(' ')
    pendingSection = []
  }
  cur = { number, printedNumber, title, page, pageEnd: page, section, language: LANG_FIXES[`${number}:${title}`] ?? language, notes: [], authors: [], stanzas: [], preLines: [] }
  stanza = null
  hymns.push(cur)
}

function handleLine(line, page) {
  const marker = line.find(
    (i) => i.h === 10 && isDigits(i.s) && i.x < 130 && line.every((o) => o === i || o.x > i.x),
  )
  const bis = line.filter((i) => i.h === 10 && i.x >= 200 && /^\(?bis\)?$/i.test(i.s.trim()))
  const text = line
    .filter((i) => i !== marker && !bis.includes(i) && i.h === 10)
    .map((i) => i.s)
    .join('')
    .replace(/\s+$/, '')
  if (!cur) return
  cur.pageEnd = page
  if (marker) {
    stanza = { number: Number(marker.s.trim()), lines: [] }
    cur.stanzas.push(stanza)
  }
  if (!text && !bis.length) return
  const value = text + (bis.length ? ' (bis)' : '')
  if (!stanza) {
    cur.preLines.push(value) // reference note or an unnumbered single stanza; decided when the hymn ends
    return
  }
  stanza.lines.push(value)
}

for (const pg of pages) {
  if (pg.page < 6) continue
  if (pg.items.some((i) => i.h >= 14 && /KULONGOLOKA/.test(i.s))) break // alphabetical index starts here

  for (const h of pg.items.filter((i) => i.h >= 14 && !IGNORED_HEADINGS.test(i.s.trim()))) {
    pendingSection.push(h.s.trim())
    const lang = SECTION_LANG.find(([re]) => re.test(h.s))
    if (lang) language = lang[1]
  }

  const items = pg.items.filter((i) => i.h >= 8 && i.h <= 11 && !(i.h === 11 && i.y > 380))
  const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x)
  const lines = []
  for (const it of sorted) {
    const last = lines[lines.length - 1]
    if (last && Math.abs(last.y - it.y) <= 2) last.items.push(it)
    else lines.push({ y: it.y, items: [it] })
  }
  for (const l of lines) l.items.sort((a, b) => a.x - b.x)

  for (const l of lines) {
    // The PDF sometimes splits a number into "10 4" (= 104)
    const num = l.items.find((i) => i.h === 11 && /^\d+(\s\d+)*$/.test(i.s.trim()) && i.x < 100)
    if (num) {
      num.s = num.s.replace(/\s+/g, '')
      const title = l.items
        .filter((i) => i !== num && i.x > num.x && i.h >= 10)
        .map((t) => t.s)
        .join('')
        .trim()
      startHymn(Number(num.s.trim()), title, pg.page)
      continue
    }
    const sizeEleven = l.items.filter((i) => i.h === 11)
    if (sizeEleven.length) {
      const t = sizeEleven.map((i) => i.s).join('').trim()
      const glued = /^(\d{1,3})(?=\D)\s*(.+)$/.exec(t)
      if (glued) {
        startHymn(Number(glued[1]), glued[2].trim(), pg.page)
        continue
      }
      if (/^[IVX]+$/.test(t)) continue // stray roman numeral, not a section
      if (t === t.toUpperCase() && !/\d/.test(t)) {
        pendingSection.push(t)
        continue
      }
      issue(pg.page, `size-11 line not recognised: "${t}"`)
      continue
    }
    const small = l.items.filter((i) => i.h <= 9)
    if (small.length && cur) {
      const t = small.map((i) => i.s).join('').trim()
      if (small[0].x >= 200) cur.authors.push(t)
      else cur.notes.push(t)
      const rest = l.items.filter((i) => i.h === 10)
      if (rest.length) handleLine(rest, pg.page)
      continue
    }
    handleLine(l.items, pg.page)
  }
}

const idCount = new Map()
const out = hymns.map((h) => {
  if (h.preLines.length) {
    if (h.stanzas.length) h.notes.push(...h.preLines)
    else h.stanzas.push({ number: null, lines: h.preLines })
  }
  const stanzas = h.stanzas.map((s, idx) => ({
    number: s.number ?? idx + 1,
    lyrics: s.lines.join('\n'),
    isRefrain: false,
  }))
  let title = h.title
  let titleDerived = false
  if (!title && stanzas.length) {
    title = stanzas[0].lyrics.split('\n')[0]
    titleDerived = true
  }
  const baseId = `hymn-${String(h.number).padStart(3, '0')}`
  const n = (idCount.get(baseId) ?? 0) + 1
  idCount.set(baseId, n)
  return {
    id: n === 1 ? baseId : `${baseId}-${String.fromCharCode(96 + n)}`, // duplicates printed in the PDF: -b, -c
    number: h.number,
    printedNumber: h.printedNumber,
    title,
    titleDerived: titleDerived || undefined,
    language: h.language,
    section: h.section ?? undefined,
    author: h.authors.length ? h.authors.join(' ') : undefined,
    sourcePages: [h.page, h.pageEnd],
    reviewStatus: 'needs_review',
    references: h.notes,
    stanzas,
  }
})

const seen = new Map()
for (const h of out) {
  if (seen.has(h.number)) issue(h.sourcePages[0], `duplicate number ${h.number} ("${h.title}" vs "${seen.get(h.number)}")`)
  else seen.set(h.number, h.title)
  if (!h.stanzas.length) issue(h.sourcePages[0], `hymn ${h.number} has no lyrics`)
  if (h.titleDerived) issue(h.sourcePages[0], `hymn ${h.number} has no printed title; first line used`)
  if (h.stanzas.some((s, i) => s.number !== i + 1)) {
    issue(h.sourcePages[0], `hymn ${h.number} stanza numbers [${h.stanzas.map((s) => s.number).join(',')}]`)
  }
}
const numbers = [...seen.keys()].sort((a, b) => a - b)
const missing = []
for (let n = numbers[0]; n <= numbers[numbers.length - 1]; n++) if (!seen.has(n)) missing.push(n)

mkdirSync(dirname(catalogueOut), { recursive: true })
mkdirSync(dirname(reportOut), { recursive: true })
writeFileSync(
  catalogueOut,
  JSON.stringify({ catalogueVersion: 'pdf-import-1', source: 'mhalamala.pdf', hymns: out }, null, 1),
)
const report = [
  `Hymns parsed: ${out.length} (numbers ${numbers[0]}-${numbers[numbers.length - 1]})`,
  `Missing numbers in range: ${missing.length ? missing.join(', ') : 'none'}`,
  `Issues: ${issues.length}`,
  ...issues.map((i) => `- p.${i.page}: ${i.msg}`),
].join('\n')
writeFileSync(reportOut, report)
console.log(report.split('\n').slice(0, 3).join('\n'))
