import { expect, it } from 'vitest'
import { summary } from '../src/engine/summary.ts'
import type { Belief } from '../src/engine/types.ts'
import beliefsJson from '../src/data/beliefs.json'

const beliefs = beliefsJson as Belief[]

it('separates ideas still waiting from ideas passed since, and leaves out the rest', () => {
  const text = summary(beliefs, ['while-runs-first', 'div-mod-swapped'], [{ belief: 'while-runs-first', from: 'running-total' }], 3, 6)
  expect(text).toBe(
    [
      'Trace trainer summary for my teacher',
      'Snippets finished: 3 of 6',
      '- May think: a while loop always runs at least once. Still to be retested on another snippet.',
      '- Earlier seemed to think: DIV and MOD are the other way round. Got it right once since, on another snippet.',
      'Only ideas the app could name are listed. This is not a mark, and the app can be wrong.',
    ].join('\n'),
  )
})
