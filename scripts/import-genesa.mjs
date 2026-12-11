import { readFileSync, writeFileSync } from 'node:fs'
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'

const [pdfPath, outputPath] = process.argv.slice(2)
if (!pdfPath || !outputPath) throw new Error('Uso: node scripts/import-genesa.mjs <pdf> <json>')

const document = await getDocument({ data: new Uint8Array(readFileSync(pdfPath)), useSystemFonts: true }).promise
const lines = []
for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber++) {
  const content = await (await document.getPage(pageNumber)).getTextContent()
  let line
  for (const item of content.items) {
    if (!item.str?.trim()) continue
    const y = Math.round(item.transform[5])
    if (!line || line.y !== y || line.font !== item.fontName) {
      line = { page: pageNumber, y, font: item.fontName, text: '', end: 0 }
      lines.push(line)
    }
    if (line.text && item.transform[4] - line.end > 1.5 && !line.text.endsWith(' ') && !item.str.startsWith(' ')) line.text += ' '
    line.text += item.str
    line.end = item.transform[4] + item.width
  }
}

const chapters = []
let chapter
let verse
let continuation
let expected = 1
let previousBodyLine
const problems = []
for (const line of lines) {
  const text = line.text.trim()
  if (text.startsWith('Todos os direitos reservados')) break
  if (line.font === 'g_d0_f1') {
    previousBodyLine = undefined
    const chapterMatch = /^Genesa (\d+)$/.exec(text)
    if (chapterMatch) {
      const number = Number(chapterMatch[1])
      if (number !== chapters.length + 1) throw new Error(`Capítulo inesperado na página ${line.page}: ${text}`)
      chapter = { number, sections: [] }
      chapters.push(chapter)
      verse = undefined
      continuation = undefined
      expected = 1
    } else {
      if (!chapter) throw new Error(`Título antes do primeiro capítulo: ${text}`)
      chapter.sections.push({ title: text })
      if (verse) continuation = { number: verse.number, text: '', continuation: true }
    }
    continue
  }
  if (!chapter) throw new Error(`Texto antes do primeiro capítulo: ${text}`)
  if (line.font === 'g_d0_f5') {
    previousBodyLine = undefined
    chapter.sections.push({ title: text })
    if (verse) continuation = { number: verse.number, text: '', continuation: true }
    continue
  }
  if (line.font !== 'g_d0_f3') throw new Error(`Fonte inesperada ${line.font} na página ${line.page}`)
  const matches = [...text.matchAll(/(?:^|\s)(\d{1,3})(?:-(\d{1,3}))?(?=$|\s|[A-Za-zÀ-ÿ“‘(])/g)]
  let from = 0
  let appendedOnLine = false
  const append = (value) => {
    if (continuation) {
      verse = continuation
      chapter.sections.push(verse)
      continuation = undefined
    }
    let separator = ''
    if (verse.text && !verse.text.endsWith('-')) {
      separator = !appendedOnLine && previousBodyLine?.page === line.page && previousBodyLine.y - line.y > 21 ? '\n' : ' '
    }
    verse.text += separator + value
    appendedOnLine = true
  }
  for (const match of matches) {
    const number = Number(match[1])
    if (number !== expected) continue
    const start = match.index + match[0].length - match[0].trimStart().length
    if (chapter.number === 41 && number === 7 && text.slice(0, start).endsWith("min'woko ya ") && text.slice(match.index + match[0].length).startsWith(' ya koroni')) continue
    const before = text.slice(from, start).trim()
    if (before) {
      if (!verse) throw new Error(`Texto sem versículo: ${chapter.number} página ${line.page}: ${before}`)
      append(before)
    }
    const end = match[2] ? Number(match[2]) : number
    if (end < number) throw new Error(`Intervalo inválido: ${match[0]}`)
    verse = { number: end === number ? String(number) : `${number}-${end}`, text: '' }
    chapter.sections.push(verse)
    continuation = undefined
    expected = end + 1
    from = match.index + match[0].length
  }
  const rest = text.slice(from).trim()
  if (rest) {
    if (!verse) throw new Error(`Texto sem versículo: ${chapter.number} página ${line.page}: ${rest}`)
    append(rest)
  }
  previousBodyLine = line
  if (matches.some((match) => Number(match[1]) >= expected && Number(match[1]) < expected + 5)) {
    problems.push(`${chapter.number}, página ${line.page}: ${text}`)
  }
}
if (chapters.length !== 50) throw new Error(`Esperados 50 capítulos, encontrados ${chapters.length}`)
const finalVerses = [31, 25, 24, 26, 32, 22, 24, 22, 29, 32, 32, 20, 18, 24, 21, 16, 27, 33, 38, 18, 34, 24, 20, 67, 34, 35, 46, 22, 35, 43, 55, 32, 20, 31, 29, 43, 36, 30, 23, 23, 57, 38, 34, 34, 28, 34, 31, 22, 33, 26]
for (const chapter of chapters) {
  const numbers = chapter.sections.filter((section) => section.number && !section.continuation).flatMap((section) => {
    const [start, end = start] = section.number.split('-').map(Number)
    return Array.from({ length: end - start + 1 }, (_, index) => start + index)
  })
  if (numbers.length !== finalVerses[chapter.number - 1] || numbers.some((number, index) => number !== index + 1)) {
    throw new Error(`Numeração incompleta no capítulo ${chapter.number}`)
  }
  for (const section of chapter.sections) {
    if (section.text !== undefined) section.text = section.text.trim()
  }
}
writeFileSync(outputPath, JSON.stringify(chapters, null, 2) + '\n')
console.log(`Capítulos: ${chapters.length}; entradas de versículos: ${chapters.flatMap((c) => c.sections).filter((s) => s.number && !s.continuation).length}`)
console.log('Possíveis numerações inesperadas:\n' + problems.join('\n'))
