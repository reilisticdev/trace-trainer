import { describe, expect, it } from 'vitest'
import { build } from '../scripts/program.ts'
import { programs } from '../scripts/snippets.ts'
import { isCorrect, matchingBeliefs, matchingSlips, sameEntry } from '../src/engine/check.ts'
import { start, submit, type Session } from '../src/engine/session.ts'
import type { Belief, Entry, Snippet } from '../src/engine/types.ts'
import beliefsJson from '../src/data/beliefs.json'
import snippetsJson from '../src/data/snippets.json'

const snippets = snippetsJson as unknown as Snippet[]
const beliefs = beliefsJson as Belief[]

it('snippets.json matches the programs (run `pnpm traces` if this fails)', () => {
  expect(snippets).toEqual(JSON.parse(JSON.stringify(programs.map((p) => build(p)))))
})

describe.each(snippets)('$id', (snippet) => {
  it('can be completed with the correct answers', () => {
    let s: Session = start
    for (const step of snippet.steps) s = submit(snippet, s, step.answer)
    expect(s).toEqual({ index: snippet.steps.length, recheck: null, stopped: null })
  })

  it('writes every numbered line to a real column', () => {
    const lines = snippet.code.flatMap((c) => (c.n === null ? [] : [String(c.n)]))
    expect(Object.keys(snippet.lineColumn)).toEqual(lines)
    for (const id of Object.values(snippet.lineColumn)) expect(snippet.columns.map((c) => c.id)).toContain(id)
  })

  it.each(snippet.beliefs)('separates %s from other beliefs and slips where it first shows', (id) => {
    expect(beliefs.map((b) => b.id)).toContain(id)
    const first = snippet.steps.find((step) => step.predictions[id])!
    expect(matchingBeliefs(first, first.predictions[id])).toEqual([id])
    expect(matchingSlips(first, first.predictions[id])).toEqual([])
  })

  it('never predicts an answer that is marked correct', () => {
    for (const step of snippet.steps)
      for (const wrong of Object.values(step.predictions))
        for (const ok of [step.answer, ...(step.alsoAccept ?? [])]) expect(sameEntry(wrong, ok)).toBe(false)
  })

  /** Answer correctly until the belief first disagrees, then answer as that believer twice. */
  it.each(snippet.beliefs)('names %s when a student holds it', (id) => {
    let s: Session = start
    while (!snippet.steps[s.index].predictions[id]) s = submit(snippet, s, snippet.steps[s.index].answer)
    const wrong = snippet.steps[s.index].predictions[id]
    s = submit(snippet, submit(snippet, s, wrong), wrong)
    expect(s.stopped?.belief).toBe(id)
  })
})

describe('honesty rules', () => {
  const snippet = snippets[0]
  const bad: Entry = { next: 1, value: '999' }

  it('asks the student to check before judging', () => {
    const s = submit(snippet, start, bad)
    expect(s).toMatchObject({ index: 0, recheck: bad, stopped: null })
  })

  it('says it is not sure when no belief predicts the answer', () => {
    const s = submit(snippet, submit(snippet, start, bad), bad)
    expect(s.stopped).toEqual({ entry: bad, belief: null, skippedCondition: false })
  })

  it('does not name a belief when the second answer differs from the first', () => {
    const step = snippet.steps.findIndex((st) => st.predictions['while-runs-first'])
    const at = { ...start, index: step }
    const s = submit(snippet, submit(snippet, at, bad), snippet.steps[step].predictions['while-runs-first'])
    expect(s.stopped?.belief).toBeNull()
  })
})

describe('false diagnoses found in review', () => {
  const snippet = snippets[0]
  const twice = (index: number, entry: Entry) => submit(snippet, submit(snippet, { ...start, index }, entry), entry)
  const trueChecks = snippet.steps.flatMap((s, i) => (s.answer.next === 4 && s.answer.value === 'True' ? [i] : []))

  it.each(trueChecks)('a skipped condition row at step %i is not called a belief', (i) => {
    const skipped = snippet.steps[i + 1].answer
    expect(twice(i, skipped).stopped).toMatchObject({ belief: null, skippedCondition: true })
  })

  it.each(['unchanged', 'added-only'])('the "%s" slip is never called a belief', (slip) => {
    snippet.steps.forEach((step, i) => {
      if (step.slips[slip]) expect(twice(i, step.slips[slip]).stopped?.belief).toBeNull()
    })
  })
})

it.each(snippets)('$id only offers the optional for row when the program ends', (snippet) => {
  for (const step of snippet.steps) if (step.alsoAccept) expect(step.answer.next).toBe('end')
})

it.each(beliefs)('$id is tested by at least one snippet', ({ id }) => {
  expect(snippets.some((s) => s.beliefs.includes(id))).toBe(true)
})

it('a value one out never names a belief', () => {
  for (const snippet of snippets)
    snippet.steps.forEach((step, index) => {
      const { next, value } = step.answer
      if (next === 'end' || !value || value === 'True' || value === 'False') return
      const oneOut = Number.isNaN(Number(value))
        ? [value.slice(0, -1), value.slice(1), value + 'x']
        : [String(Number(value) - 1), String(Number(value) + 1)]
      for (const wrong of oneOut.filter(Boolean)) {
        const entry = { next, value: wrong }
        const s = submit(snippet, submit(snippet, { ...start, index }, entry), entry)
        expect(s.stopped?.belief ?? null).toBeNull()
      }
    })
})

it('a single wrong True or False never names a belief', () => {
  for (const snippet of snippets)
    snippet.steps.forEach((step, index) => {
      const { next, value } = step.answer
      if (value !== 'True' && value !== 'False') return
      const flipped: Entry = { next, value: value === 'True' ? 'False' : 'True' }
      const s = submit(snippet, submit(snippet, { ...start, index }, flipped), flipped)
      expect(s.stopped?.belief).toBeNull()
    })
})

it('a value copied from an earlier row is not called a belief', () => {
  // "Dividing down", second time on line 4: 0 was in the iSteps column before it became 1.
  const snippet = snippets.find((s) => s.id === 'halving')!
  const index = snippet.steps.findIndex((s, i) => s.answer.next === 4 && i > 3)
  const copied: Entry = { next: 4, value: '0' }
  const s = submit(snippet, submit(snippet, { ...start, index }, copied), copied)
  expect(s.stopped).toMatchObject({ belief: null })
})

it('every probe tells a believer apart from a correct answer', () => {
  for (const { probe } of beliefs) {
    expect(probe.correct).not.toBe(probe.believer)
    expect(probe.code.length).toBe(3)
    expect(probe.options[probe.correct]).toBeDefined()
    expect(probe.options[probe.believer]).toBeDefined()
  }
})

it.each([' 10 ', '010', '１０', '‘10’'])('takes %j as 10', (value) => {
  expect(isCorrect({ answer: { next: 1, value: '10' }, predictions: {}, slips: {} }, { next: 1, value })).toBe(true)
})

it.each(['1', '100', '-10', '10,0', '0'])('does not take %j as 10', (value) => {
  expect(isCorrect({ answer: { next: 1, value: '10' }, predictions: {}, slips: {} }, { next: 1, value })).toBe(false)
})
