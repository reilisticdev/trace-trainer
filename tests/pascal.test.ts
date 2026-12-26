import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import snippetsJson from '../src/data/snippets.json'
import type { Snippet } from '../src/engine/types.ts'

const snippets = snippetsJson as unknown as Snippet[]
const read = (id: string, ext: string) =>
  readFileSync(new URL(`./pascal/${id.replaceAll('-', '_')}.${ext}`, import.meta.url), 'utf8')

it.each(snippets)('$id was compiled from the numbered lines the app shows', (snippet) => {
  const source = read(snippet.id, 'pas')
  // redOutput is a Delphi form control, so output lines are printed another way.
  for (const { n, text } of snippet.code)
    if (n !== null && !text.includes('redOutput')) expect(source).toContain(text.trim())
})

it.each(snippets)('$id matches the recorded compiler output, step for step', (snippet) => {
  const steps = snippet.steps.map(({ answer }) => (answer.next === 'end' ? 'end' : `${answer.next} ${answer.value}`))
  expect(steps.join(';')).toBe(read(snippet.id, 'out').trim())
})
