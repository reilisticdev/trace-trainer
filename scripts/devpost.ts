// Turns docs/writeup.md into docs/devpost.md for pasting into Devpost: absolute links, lists instead
// of tables, and no reference-style links. Run with `pnpm devpost`.
import { readFileSync, writeFileSync } from 'node:fs'

const repo = 'https://github.com/reilisticdev/trace-trainer'
const raw = 'https://raw.githubusercontent.com/reilisticdev/trace-trainer/main/docs/'
const source = readFileSync(new URL('../docs/writeup.md', import.meta.url), 'utf8').replaceAll('\r\n', '\n')

const refs = Object.fromEntries([...source.matchAll(/^\[([a-z0-9]+)\]: (\S+)$/gm)].map((m) => [m[1], m[2]]))

const text = source
  .replace(/^\[[a-z0-9]+\]: \S+\n?/gm, '')
  .replace(/\[([^\]]+)\]\[([a-z0-9]+)\]/g, (all, label, id) => (refs[id] ? `[${label}](${refs[id]})` : all))
  .replace(/\]\((screenshots\/[^)]+)\)/g, (_, path) => `](${raw}${path})`)
  .replace(/\]\(\.\.\/([^)]+)\)/g, `](${repo}/blob/main/$1)`)
  .replace(/\]\((?!https?:)([a-z-]+\.md)\)/g, `](${repo}/blob/main/docs/$1)`)
  .replace(/(?:^\|.*\|\n)+/gm, (table) => {
    const rows = table.trim().split('\n').slice(2)
    const items = rows.map((row) => {
      const [first, ...rest] = row.split('|').slice(1, -1).map((cell) => cell.trim())
      return `- **${first}**: ${rest.join(' ')}`
    })
    return `${items.join('\n')}\n`
  })

writeFileSync(new URL('../docs/devpost.md', import.meta.url), `${text.trimEnd()}\n`)
