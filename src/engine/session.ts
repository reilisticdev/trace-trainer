import { isCorrect, matchingBeliefs, matchingSlips, sameEntry } from './check.ts'
import type { Entry, Snippet } from './types.ts'

export interface Session {
  /** Index of the step the student is on. */
  index: number
  /** A first wrong answer, waiting for the student to check it. */
  recheck: Entry | null
  /** Set once the same wrong answer is given twice, or the answer changes and is still wrong. */
  /** The exam-style last `for` row, if the student added it. */
  optional?: Entry
  stopped: { entry: Entry; belief: string | null; skippedCondition: boolean } | null
}

export const start: Session = { index: 0, recheck: null, stopped: null }

export function submit(snippet: Snippet, s: Session, entry: Entry): Session {
  const step = snippet.steps[s.index]
  if (!step || s.stopped) return s
  if (isCorrect(step, entry))
    return { index: s.index + 1, recheck: null, stopped: null, ...(!sameEntry(step.answer, entry) && { optional: entry }) }
  if (!s.recheck) return { ...s, recheck: entry }
  // Name a belief only when the student stood by the answer exactly one belief predicts it and no ordinary slip does.
  const matches = sameEntry(s.recheck, entry) ? matchingBeliefs(step, entry) : []
  const slips = matchingSlips(step, entry)
  const belief = matches.length === 1 && slips.length === 0 ? matches[0] : null
  return { ...s, stopped: { entry, belief, skippedCondition: slips.includes('skipped-condition') } }
}

/** After the feedback, fill in the correct row and carry on. */
export function carryOn(s: Session): Session {
  return { index: s.index + 1, recheck: null, stopped: null }
}
