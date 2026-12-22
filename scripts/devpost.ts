// Turns docs/writeup.md into docs/devpost.md for pasting into Devpost: absolute links, lists instead
// of tables, and no reference-style links. Run with `pnpm devpost`.
import { readFileSync, writeFileSync } from 'node:fs'

const repo = 'https://github.com/reilisticdev/trace-trainer'
const raw = 'https://raw.githubusercontent.com/reilisticdev/trace-trainer/main/docs/'
const sheets: Record<string, string> = {
  '1-trace-table.png': '1-trace-and-question.png',
  '4-named.png': '2-named-and-retest.png',
  '2-not-sure.png': '3-not-sure.png',
}
const source = readFileSync(new URL('../docs/writeup.md', import.meta.url), 'utf8').replaceAll('\r\n', '\n')

const refs = Object.fromEntries([...source.matchAll(/^\[([a-z0-9]+)\]: (\S+)$/gm)].map((m) => [m[1], m[2]]))

const text = source
  .replace(/^\[[a-z0-9]+\]: \S+\n?/gm, '')
  .replace(/\[([^\]]+)\]\[([a-z0-9]+)\]/g, (all, label, id) => {
    if (!refs[id]) throw new Error(`No link for ${all}`)
    return `[${label}](${refs[id]})`
  })
  .replace(/(?:!\[[^\]]*\]\(screenshots\/[^)]+\)\n)+/g, (images) => {
    // Devpost shows images at full column width, so phone screenshots go on landscape sheets.
    const alts = [...images.matchAll(/!\[([^\]]*)\]/g)].map((m) => m[1]).join('. ')
    const sheet = Object.keys(sheets).find((name) => images.includes(name))
    if (!sheet) throw new Error(`No Devpost sheet for ${images}`)
    return `![${alts}](${raw}devpost-images/${sheets[sheet]})\n`
  })
  .replaceAll('](devpost-images/', `](${raw}devpost-images/`)
  .replace(/\]\(\.\.\/([^)]+)\)/g, `](${repo}/blob/main/$1)`)
  .replace(/\]\((?!https?:)([a-z-]+\.md)\)/g, `](${repo}/blob/main/docs/$1)`)
  .replace(/(?:^\|.*\|\n)+/gm, (table) => {
    const rows = table.trim().split('\n').slice(2)
    const items = rows.map((row) => {
      const [first, ...rest] = row.split('|').slice(1, -1).map((cell) => cell.trim())
      return `- **${first}${first.endsWith('?') ? '' : ':'}** ${rest.join(' ')}`
    })
    return `${items.join('\n')}\n`
  })

writeFileSync(new URL('../docs/devpost.md', import.meta.url), `${text.trimEnd()}\n`)
