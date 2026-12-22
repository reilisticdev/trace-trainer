import { expect, it } from 'vitest'
import type { Printed, Snippet } from '../src/engine/types.ts'
import snippetsJson from '../src/data/snippets.json'

const snippets = snippetsJson as unknown as Snippet[]

// Each snippet written again as ordinary code with the wrong idea built in, sharing nothing with the generator.
const byHand: Record<string, Record<string, () => (string | number)[] | 'never ends'>> = {
  'running-total': {
    'for-stops-early': () => {
      const out = []
      let total = 10
      for (let n = 1; n < 3; n++) {
        for (let c = 2; c <= n; c++) total += n
        out.push(total)
      }
      return out
    },
    'reset-each-pass': () => {
      const out = []
      let total = 10
      for (let n = 1; n <= 3; n++) {
        if (n >= 2) total = 10 // the restart is only noticed where the total is next changed
        for (let c = 2; c <= n; c++) total += n
        out.push(total)
      }
      return out
    },
    'while-runs-first': () => {
      const out = []
      let total = 10
      for (let n = 1; n <= 3; n++) {
        let c = 2
        do {
          total += n
          c++
        } while (c <= n)
        out.push(total)
      }
      return out
    },
  },
  'digit-sum': {
    'div-mod-swapped': () => {
      let n = 472
      for (let i = 0; i < 1000; i++) {
        if (n <= 0) return []
        n = n % 10
      }
      return 'never ends'
    },
  },
  'spare-sweets': {
    'for-stops-early': () => [14 % 5, (14 % 5) + (28 % 5)],
    'div-mod-swapped': () => [2, 2 + 5, 2 + 5 + 8], // 14, 28 and 42 DIV 5
  },
  'word-parts': { 'copy-end-position': () => ['PRETORIA'.substring(2, 4) + 'PRETORIA'.substring(3, 4)[0]] },
  'letter-pairs': {
    'for-stops-early': () => ['DING', '-CO', '-COOD'],
    'reset-each-pass': () => ['DING', '-CO', '-OD', '-DI'],
    'copy-end-position': () => ['DI', '-CO', '-COO', '-COO'],
  },
  halving: {
    'while-runs-first': () => {
      let v = 20
      let steps = 0
      do {
        v = Math.floor(v / 3)
        steps++
      } while (v > 3)
      const first = steps
      do v = Math.floor(v / 3)
      while (v > 9)
      return [first, v]
    },
    'div-mod-swapped': () => [1, 20 % 3],
  },
}

const cases = snippets.flatMap((s) => s.beliefs.map((belief) => ({ s, id: s.id, belief })))

it.each(cases)('$id would print the same under $belief when written by hand', ({ s, id, belief }) => {
  const expected = byHand[id][belief]()
  const { shown, ends }: Printed = s.wouldPrint[belief]
  const actual = { shown, ends }
  if (expected === 'never ends') expect(actual).toEqual({ shown: [], ends: false })
  else expect(actual).toEqual({ shown: expected.map(String), ends: true })
})

it.each(cases)('$id really prints something different from $belief', ({ s, belief }) => {
  const { shown, ends } = s.wouldPrint[belief]
  expect({ shown, ends }).not.toEqual({ shown: s.prints, ends: true })
})

it.each(snippets)('$id really prints what its trace shows', (s) => {
  const fromTrace = s.steps.flatMap(({ answer: { next, value } }) => (next !== 'end' && s.lineColumn[next] === 'out' ? [value] : []))
  expect(s.prints).toEqual(fromTrace)
})
