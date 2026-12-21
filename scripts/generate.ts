import { writeFileSync } from 'node:fs'
import { build } from './program.ts'
import { programs } from './snippets.ts'

const snippets = programs.map((p) => build(p))
writeFileSync(new URL('../src/data/snippets.json', import.meta.url), JSON.stringify(snippets, null, 2) + '\n')
console.log(snippets.map((s) => `${s.id}: ${s.steps.length} steps`).join('\n'))
