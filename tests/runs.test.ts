import { expect, it } from 'vitest'
import type { Entry, Line, Snippet } from '../src/engine/types.ts'
import snippetsJson from '../src/data/snippets.json'

const snippets = snippetsJson as unknown as Snippet[]

type Log = (line: Line, value?: string | number) => void
/** Logs a condition line as True or False and hands the result back. */
type Test = (line: number, result: boolean) => boolean

const div = (a: number, b: number, wrong?: string) => (wrong === 'div-mod-swapped' ? a % b : Math.floor(a / b))
const mod = (a: number, b: number, wrong?: string) => (wrong === 'div-mod-swapped' ? Math.floor(a / b) : a % b)
const copy = (s: string, start: number, third: number, wrong?: string) =>
  s.slice(start - 1, wrong === 'copy-end-position' ? third : start - 1 + third)
const lastPass = (wrong?: string) => (wrong === 'for-stops-early' ? 2 : 3)

// Each program written again as ordinary code, sharing nothing with the generator. With no wrong idea it is the correct run.
const byHand: Record<string, (log: Log, test: Test, wrong?: string) => void> = {
  'running-total': (log, test, wrong) => {
    let total = 10
    log(1, total)
    for (let n = 1; n <= lastPass(wrong); n++) {
      log(2, n)
      let c = 2
      log(3, c)
      let restart = wrong === 'reset-each-pass' // Only noticed where the total is next changed
      const body = () => {
        if (restart) total = 10
        restart = false
        total += n
        log(5, total)
        c++
        log(6, c)
      }
      // The believer goes straight into the body where the real loop would be skipped.
      if (wrong === 'while-runs-first' && c > n) body()
      while (test(4, c <= n)) body()
      log(7, total)
    }
    log('end')
  },
  'digit-sum': (log, test, wrong) => {
    let n = 472
    log(1, n)
    let sum = 0
    log(2, sum)
    for (let pass = 1; test(3, n > 0); pass++) {
      if (pass > 20) return // Never reaches the end
      sum += mod(n, 10, wrong)
      log(4, sum)
      n = div(n, 10, wrong)
      log(5, n)
    }
    log(6, sum)
    log('end')
  },
  'spare-sweets': (log, _test, wrong) => {
    let spare = 0
    log(1, spare)
    for (let bag = 1; bag <= lastPass(wrong); bag++) {
      log(2, bag)
      const sweets = bag * 14
      log(3, sweets)
      spare += mod(sweets, 5, wrong)
      log(4, spare)
      log(5, spare)
    }
    log('end')
  },
  'word-parts': (log, _test, wrong) => {
    const word = 'PRETORIA'
    log(1, word)
    let a = copy(word, 3, 4, wrong)
    log(2, a)
    const b = copy(word, 4, 4, wrong)
    log(3, b)
    a += b[0]
    log(4, a)
    log(5, a.length)
    log(6, a)
    log('end')
  },
  'letter-pairs': (log, _test, wrong) => {
    const word = 'CODING'
    log(1, word)
    log(2, copy(word, 3, 4, wrong))
    let line = '-'
    log(3, line)
    for (let pos = 1; pos <= lastPass(wrong); pos++) {
      log(4, pos)
      if (wrong === 'reset-each-pass') line = '-'
      line += copy(word, pos, 2, wrong)
      log(5, line)
      log(6, line)
    }
    log('end')
  },
  halving: (log, test, wrong) => {
    let v = 20
    log(1, v)
    let steps = 0
    log(2, steps)
    // 20 > 3 is True on entry, so running the body first changes nothing here.
    while (test(3, v > 3)) {
      v = div(v, 3, wrong)
      log(4, v)
      steps++
      log(5, steps)
    }
    log(6, steps)
    const body = () => {
      v = div(v, 3, wrong)
      log(8, v)
    }
    if (wrong === 'while-runs-first' && v <= 9) body()
    while (test(7, v > 9)) body()
    log(9, v)
    log('end')
  },
}

function run(id: string, wrong?: string): Entry[] {
  const rows: Entry[] = []
  const log: Log = (next, value) => rows.push(value === undefined ? { next } : { next, value: String(value) })
  byHand[id](log, (line, result) => (log(line, result ? 'True' : 'False'), result), wrong)
  return rows
}

const cases = snippets.flatMap((s) => s.beliefs.map((belief) => ({ s, id: s.id, belief, would: s.wouldPrint[belief] })))

it.each(snippets)('$id has the correct run written by hand', (s) => {
  expect(s.steps.map((step) => step.answer)).toEqual(run(s.id))
})

it.each(cases)('$id would run these rows under $belief', ({ id, belief, would }) => {
  const expected = run(id, belief)
  expect(would.ends).toBe(expected.at(-1)?.next === 'end')
  // A run that never ends is cut off, and the test below checks where.
  expect(would.rows).toEqual(would.ends ? expected : expected.slice(0, would.rows.length))
})

it.each(cases)('$id first goes wrong under $belief at a mistake that names it', ({ s, id, belief }) => {
  const right = run(id)
  const wrong = run(id, belief)
  const split = right.findIndex((row, i) => row.next !== wrong[i]?.next || row.value !== wrong[i]?.value)
  expect(split).toBeGreaterThan(-1)
  expect(s.steps[split].predictions[belief]).toEqual(wrong[split])
})

it.each(cases)('$id shows the output of its own rows under $belief', ({ s, would }) => {
  expect(would.rows.filter(({ next }) => s.lineColumn[next] === 'out').map(({ value }) => value)).toEqual(would.shown)
})

it.each(cases.filter(({ would }) => !would.ends))('$id really goes round for ever under $belief', ({ s, would }) => {
  // A state is the line just run plus the latest value in every column. These programs take no input, so
  // the same state twice must lead to the same rows again. The last row is the first one to repeat a state.
  const latest: Record<string, string | undefined> = {}
  const states = would.rows.map(({ next, value }) => {
    latest[s.lineColumn[next]] = value
    return JSON.stringify([next, s.columns.map(({ id }) => latest[id] ?? null)])
  })
  expect(states.indexOf(states.at(-1)!)).toBeLessThan(states.length - 1)
  expect(new Set(states).size).toBe(states.length - 1)
})
