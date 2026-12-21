import { describe, expect, it } from 'vitest'
import { build } from '../scripts/program.ts'
import { programs } from '../scripts/snippets.ts'
import { matchingBeliefs, sameEntry } from '../src/engine/check.ts'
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

  it.each(snippet.beliefs)('separates %s from every other belief somewhere', (id) => {
    expect(beliefs.map((b) => b.id)).toContain(id)
    const unique = snippet.steps.filter(
      (step) => step.predictions[id] && matchingBeliefs(step, step.predictions[id]).length === 1,
    )
    expect(unique.length).toBeGreaterThan(0)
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
    expect(s.stopped).toEqual({ entry: bad, belief: null })
  })

  it('does not name a belief when the second answer differs from the first', () => {
    const step = snippet.steps.findIndex((st) => st.predictions['while-runs-first'])
    const at = { ...start, index: step }
    const s = submit(snippet, submit(snippet, at, bad), snippet.steps[step].predictions['while-runs-first'])
    expect(s.stopped?.belief).toBeNull()
  })
})

it('every probe tells a believer apart from a correct answer', () => {
  for (const { probe } of beliefs) {
    expect(probe.correct).not.toBe(probe.believer)
    expect(probe.code.length).toBe(3)
    expect(probe.options[probe.correct]).toBeDefined()
    expect(probe.options[probe.believer]).toBeDefined()
  }
})
