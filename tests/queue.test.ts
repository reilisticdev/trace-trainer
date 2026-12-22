import { describe, expect, it } from 'vitest'
import { addRetest, failRetest, passStep, retestSnippet } from '../src/engine/queue.ts'
import type { Snippet } from '../src/engine/types.ts'
import beliefsJson from '../src/data/beliefs.json'
import snippetsJson from '../src/data/snippets.json'

const snippets = snippetsJson as unknown as Snippet[]

describe.each(beliefsJson)('retesting $id', ({ id }) => {
  const from = snippets.findIndex((s) => s.beliefs.includes(id))
  const queue = addRetest([], id, snippets[from].id)

  it('sends the student to a different snippet that tests it', () => {
    const next = retestSnippet(snippets, queue, from)!
    expect(next).not.toBe(from)
    expect(snippets[next].beliefs).toContain(id)
  })

  it('clears only on another snippet, at a step that would have caught it', () => {
    const other = snippets[retestSnippet(snippets, queue, from)!]
    const catches = other.steps.find((s) => id in s.predictions)!
    const misses = other.steps.find((s) => !(id in s.predictions))!
    expect(passStep(queue, catches, other.id)).toEqual([])
    expect(passStep(queue, misses, other.id)).toEqual(queue)
    expect(passStep(queue, catches, snippets[from].id)).toEqual(queue)
    // Missed there first: the later right answer on that snippet no longer clears it.
    const missed = failRetest(queue, id, other.id)
    expect(missed).toEqual([{ belief: id, from: other.id }])
    expect(passStep(missed, catches, other.id)).toEqual(missed)
    expect(failRetest([], id, other.id)).toEqual([])
  })
})

it('queues each belief once', () => {
  expect(addRetest(addRetest([], 'x', 'a'), 'x', 'b')).toEqual([{ belief: 'x', from: 'b' }])
})
