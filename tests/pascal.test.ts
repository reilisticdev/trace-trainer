import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import snippetsJson from '../src/data/snippets.json'
import type { Snippet } from '../src/engine/types.ts'

const snippets = snippetsJson as unknown as Snippet[]

it.each(snippets)('$id matches the compiled Pascal, step for step', (snippet) => {
  const file = new URL(`./pascal/${snippet.id.replaceAll('-', '_')}.out`, import.meta.url)
  const steps = snippet.steps.map(({ answer }) => (answer.next === 'end' ? 'end' : `${answer.next} ${answer.value}`))
  expect(steps.join(';')).toBe(readFileSync(file, 'utf8').trim())
})
