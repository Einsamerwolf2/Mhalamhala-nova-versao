import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'

const [pdfPath, out] = process.argv.slice(2)
const doc = await getDocument({ data: new Uint8Array(readFileSync(pdfPath)), useSystemFonts: true }).promise
const pages = []
for (let p = 1; p <= doc.numPages; p++) {
  const page = await doc.getPage(p)
  const vp = page.getViewport({ scale: 1 })
  const c = await page.getTextContent()
  pages.push({
    page: p,
    w: Math.round(vp.width),
    h: Math.round(vp.height),
    items: c.items
      .filter((i) => i.str && i.str.trim())
      .map((i) => ({ s: i.str, x: Math.round(i.transform[4]), y: Math.round(i.transform[5]), h: Math.round(i.height * 10) / 10 })),
  })
}
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, JSON.stringify(pages))
const sizes = {}
const dims = {}
for (const pg of pages) {
  dims[`${pg.w}x${pg.h}`] = (dims[`${pg.w}x${pg.h}`] ?? 0) + 1
  for (const i of pg.items) sizes[i.h] = (sizes[i.h] ?? 0) + 1
}
console.log(dims, sizes)
