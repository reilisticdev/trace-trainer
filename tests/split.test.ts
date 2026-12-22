import { expect, it } from 'vitest'
import { agrees, printedBy, split } from '../src/engine/split.ts'
import type { Snippet } from '../src/engine/types.ts'
import snippetsJson from '../src/data/snippets.json'

const snippets = snippetsJson as unknown as Snippet[]
const cases = snippets.flatMap((s) => s.beliefs.map((belief) => ({ s, id: s.id, belief, runs: split(s, belief) })))

it.each(cases)('$id under $belief: lining the runs up loses, adds and reorders nothing', ({ s, belief, runs }) => {
  const lane = (side: 'idea' | 'real') => runs.rows.flatMap((r) => r[side].entry ?? [])
  expect(lane('real')).toEqual(s.steps.map((x) => x.answer).filter((e) => e.next !== 'end'))
  expect(lane('idea')).toEqual(s.wouldPrint[belief].rows.filter((e) => e.next !== 'end'))
  expect(printedBy(s, runs.rows.map((r) => r.idea))).toEqual(s.wouldPrint[belief].shown)
  expect(printedBy(s, runs.rows.map((r) => r.real))).toEqual(s.prints)
})

it.each(cases)('$id under $belief: the runs split on the row the student would get wrong', ({ s, belief, runs }) => {
  const { idea } = runs.rows[runs.at]
  expect(runs.at).toBeGreaterThan(0)
  expect(runs.rows.slice(0, runs.at).every(agrees)).toBe(true)
  // An idea that ends the program early has no more lines to run.
  const wrong = s.steps[runs.at].predictions[belief]
  if (wrong.next === 'end') expect(idea.state).toBe('over')
  else expect(idea.entry).toEqual(wrong)
})

it.each(cases)('$id under $belief: rows side by side run the same line', ({ runs }) => {
  for (const { idea, real } of runs.rows) if (idea.entry && real.entry) expect(idea.line).toBe(real.line)
})

it('shows the body that a while loop would not run as extra rows', () => {
  const { rows, at } = split(snippets[0], 'while-runs-first')
  expect(rows.slice(at, at + 4).map((r) => [r.idea.entry?.next, r.real.entry?.next])).toEqual([[5, undefined], [6, undefined], [4, 4], [7, 7]])
  expect(rows[at].real).toEqual({ line: 4, state: 'waits' })
})
