import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

/** Runs one item the right way, or the way someone with its idea expects. */
const items: Record<string, (believer: boolean) => string> = {
  A1: (b) => String(whileFrom(50, (n) => n < 50, 10, b)),
  B1: (b) => String(whileFrom(8, (n) => n > 8, -3, b)),
  A2: (b) => String(sum(2, b ? 3 : 4)),
  B2: (b) => String(sum(3, b ? 4 : 5)),
  A3: (b) => String(b ? 4 + 2 : 4 + 2 * 3),
  B3: (b) => String(b ? 5 + 3 : 5 + 3 * 4),
  A4: (b) => divMod(23, 7, b),
  B4: (b) => divMod(38, 6, b),
  A5: (b) => ('PLANET'.slice(1, b ? 3 : 1 + 3)),
  B5: (b) => ('GARDENS'.slice(2, b ? 4 : 2 + 4)),
}
function whileFrom(n: number, test: (n: number) => boolean, step: number, runsFirst: boolean) {
  if (runsFirst) n += step
  while (test(n)) n += step
  return n
}
const sum = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i).reduce((a, b) => a + b, 0)
const divMod = (a: number, b: number, swapped: boolean) => (swapped ? [a % b, Math.trunc(a / b)] : [Math.trunc(a / b), a % b]).join(' ')

const kit = readFileSync('docs/study-kit.md', 'utf8')
const key = [...kit.matchAll(/^\| (\d) \| [^|]+ \| ([^|]+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \|$/gm)]

it('has the right and the believer answer for every item in the marking key', () => {
  expect(key).toHaveLength(5)
  for (const [, n, aRight, aBeliever, bRight, bBeliever] of key) {
    expect([aRight, aBeliever, bRight, bBeliever]).toEqual([items[`A${n}`](false), items[`A${n}`](true), items[`B${n}`](false), items[`B${n}`](true)])
    expect(aRight).not.toBe(aBeliever)
    expect(bRight).not.toBe(bBeliever)
  }
})

it('matches the compiled program', () => {
  const out = readFileSync('tests/pascal/study_kit.out', 'utf8').trim()
  expect(out).toBe(['A', 'B'].flatMap((form) => [1, 2, 3, 4, 5].map((n) => `${form}${n} ${items[form + n](false)};`)).join(''))
})
