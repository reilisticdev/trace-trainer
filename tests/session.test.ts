import { describe, expect, it } from 'vitest'
import { exampleMistake, firstShows, restore, start, submit, type Session } from '../src/engine/session.ts'
import type { Snippet } from '../src/engine/types.ts'
import beliefsJson from '../src/data/beliefs.json'
import snippetsJson from '../src/data/snippets.json'

const snippets = snippetsJson as unknown as Snippet[]
const saved = (s: Session) => JSON.parse(JSON.stringify(s)) as unknown

describe.each(snippets)('saving $id', (snippet) => {
  it('restores every stage of a trace exactly', () => {
    let s = start
    for (const step of snippet.steps) {
      expect(restore(snippet, saved(s))).toEqual(s)
      const wrong = Object.values(step.predictions)[0] ?? { next: 1, value: 'zz' }
      const once = submit(snippet, s, wrong)
      expect(restore(snippet, saved(once))).toEqual(once)
      const twice = submit(snippet, once, wrong)
      expect(restore(snippet, saved(twice))).toEqual(twice)
      s = submit(snippet, s, step.alsoAccept?.[0] ?? step.answer)
    }
    expect(restore(snippet, saved(s))).toEqual(s)
  })
})

it.each([null, undefined, 'x', [], {}, { index: -1 }, { index: 1.5 }, { index: 999 }, { index: '2' }])('ignores damaged progress %j', (data) => {
  expect(restore(snippets[0], data)).toBeNull()
})

it('drops saved answers that no longer fit the snippet', () => {
  expect(restore(snippets[0], { index: 2, recheck: { next: 42, value: '1' }, stopped: 'x' })).toEqual({ ...start, index: 2 })
})

it('has an example mistake that the wording on screen describes', () => {
  const { index, stopped } = exampleMistake(snippets[0], 'while-runs-first')
  expect(snippets[0].steps[index].answer.next).toBe(4)
  expect(stopped).toMatchObject({ entry: { next: 5 }, belief: 'while-runs-first' })
})

it.each(beliefsJson.map((b) => b.id))('can show %s as an example', (id) => {
  const { snippet, index } = firstShows(snippets, id)
  const example = exampleMistake(snippet, id)
  expect(example.index).toBe(index)
  expect(example.stopped?.belief).toBe(id)
  // The words on screen must give the same answers as the data.
  const words = beliefsJson.find((b) => b.id === id)!.example
  const { answer } = snippet.steps[index]
  const wrong = example.stopped!.entry
  expect(words).toContain(answer.value === 'False' ? `${snippet.steps[index].why}, which is False` : answer.value)
  expect(words).toContain(wrong.next === 'end' ? 'said the program ends' : wrong.next !== answer.next ? `line ${wrong.next} should not run` : `wrote ${wrong.value}.`)
})
