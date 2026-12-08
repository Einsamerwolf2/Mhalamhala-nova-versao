// Release validation: no fixed total is assumed. Exits with code 1 on hard errors.
import { readFileSync } from 'node:fs'

const { hymns } = JSON.parse(readFileSync(new URL('../src/data/catalogue.json', import.meta.url), 'utf8'))
const errors = []
const warnings = []

const ids = new Set()
const numbers = new Set()
for (const h of hymns) {
  if (ids.has(h.id)) errors.push(`duplicate id ${h.id}`)
  ids.add(h.id)
  numbers.add(h.number)
  if (!Number.isInteger(h.number) || h.number <= 0) errors.push(`${h.id}: invalid number`)
  if (!h.title?.trim()) errors.push(`${h.id}: empty title`)
  if (!h.stanzas?.length || h.stanzas.some((s) => !s.lyrics?.trim())) errors.push(`${h.id}: empty lyrics`)
  if (h.titleDerived) warnings.push(`${h.id}: title derived from first line`)
  if (h.reviewStatus !== 'reviewed') warnings.push(`${h.id}: not reviewed`)
}
const sorted = [...numbers].sort((a, b) => a - b)
const gaps = []
for (let n = sorted[0]; n <= sorted[sorted.length - 1]; n++) if (!numbers.has(n)) gaps.push(n)
if (gaps.length) warnings.push(`numbering gaps: ${gaps.join(', ')}`)
const dup = hymns.length - numbers.size
if (dup) warnings.push(`${dup} entries share a number with another entry (ids with -b suffix)`)

console.log(`${hymns.length} hymns, numbers ${sorted[0]}-${sorted[sorted.length - 1]}`)
console.log(`${errors.length} errors, ${warnings.length} warnings`)
errors.forEach((e) => console.log('ERROR', e))
if (process.argv.includes('--verbose')) warnings.forEach((w) => console.log('warn', w))
process.exit(errors.length ? 1 : 0)
