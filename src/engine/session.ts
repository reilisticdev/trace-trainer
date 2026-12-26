import { isCorrect, matchingBeliefs, matchingSlips, sameEntry } from './check.ts'
import type { Entry, Snippet } from './types.ts'

export interface Session {
  /** Index of the step the student is on. */
  index: number
  /** A first wrong answer, waiting for the student to check it. */
  recheck: Entry | null
  /** Set once the same wrong answer is given twice, or the answer changes and is still wrong. */
  stopped: { entry: Entry; belief: string | null; skippedCondition: boolean } | null
  /** The exam-style last `for` row, if the student added it. */
  optional?: Entry
}

export const start: Session = { index: 0, recheck: null, stopped: null }

export function submit(snippet: Snippet, s: Session, entry: Entry): Session {
  const step = snippet.steps[s.index]
  if (!step || s.stopped) return s
  if (isCorrect(step, entry))
    return { index: s.index + 1, recheck: null, stopped: null, ...(!sameEntry(step.answer, entry) && { optional: entry }) }
  if (!s.recheck) return { ...s, recheck: entry }
  // Name a belief only when the student stood by the answer, exactly one belief predicts it, and no ordinary slip does.
  const matches = sameEntry(s.recheck, entry) ? matchingBeliefs(step, entry) : []
  const slips = matchingSlips(step, entry)
  const belief = matches.length === 1 && slips.length === 0 ? matches[0] : null
  return { ...s, stopped: { entry, belief, skippedCondition: slips.includes('skipped-condition') } }
}

/** After the feedback, fill in the correct row and carry on. */
export function carryOn(s: Session): Session {
  return { index: s.index + 1, recheck: null, stopped: null }
}

/** The first step in the app where a belief shows. */
export function firstShows(snippets: Snippet[], belief: string): { snippet: Snippet; index: number } {
  const snippet = snippets.find((s) => s.steps.some((x) => belief in x.predictions))!
  return { snippet, index: snippet.steps.findIndex((x) => belief in x.predictions) }
}

/** A ready-made mistake: the first step where a belief shows, answered that way twice. */
export function exampleMistake(snippet: Snippet, belief: string): Session {
  const { index } = firstShows([snippet], belief)
  const wrong = snippet.steps[index].predictions[belief]
  return submit(snippet, submit(snippet, { ...start, index }, wrong), wrong)
}

function restoreEntry(snippet: Snippet, data: unknown): Entry | null {
  const { next, value } = (data ?? {}) as Partial<Entry>
  if (next === 'end') return { next }
  return typeof next === 'number' && next in snippet.lineColumn && typeof value === 'string' ? { next, value } : null
}

/** Rebuilds a saved session, or returns null if it does not fit the snippet as it is now. */
export function restore(snippet: Snippet, data: unknown): Session | null {
  const saved = (data ?? {}) as Partial<Session>
  const { index } = saved
  if (typeof index !== 'number' || !Number.isInteger(index) || index < 0 || index > snippet.steps.length) return null
  const optional = restoreEntry(snippet, saved.optional)
  if (index === snippet.steps.length) return { ...start, index, ...(optional && { optional }) }
  const recheck = restoreEntry(snippet, saved.recheck)
  if (!recheck) return { ...start, index }
  const entry = restoreEntry(snippet, saved.stopped?.entry)
  // Judge the saved answers again rather than trusting a saved verdict.
  const once = submit(snippet, { ...start, index }, recheck)
  // If an update made that answer right, ask the step again.
  if (!once.recheck) return { ...start, index }
  return entry ? submit(snippet, once, entry) : once
}
