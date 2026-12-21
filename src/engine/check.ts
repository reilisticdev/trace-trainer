import type { Entry, Step } from './types.ts'

// Phones add quotes and capitals. Neither is what is being tested.
const norm = (v: string | undefined) =>
  (v ?? '').trim().replace(/^['"‘’“”]+|['"‘’“”]+$/g, '').toLowerCase()

export function sameEntry(a: Entry, b: Entry): boolean {
  if (a.next !== b.next) return false
  return a.next === 'end' || norm(a.value) === norm(b.value)
}

export function isCorrect(step: Step, entry: Entry): boolean {
  return [step.answer, ...(step.alsoAccept ?? [])].some((ok) => sameEntry(ok, entry))
}

export const matchingBeliefs = (step: Step, entry: Entry) => matching(step.predictions, entry)
export const matchingSlips = (step: Step, entry: Entry) => [
  ...matching(step.slips, entry),
  ...(isNearMiss(entry, step.answer) ? ['near-miss'] : []),
]

/** One out: a number off by one, or text with one character missing or extra. */
export function isNearMiss(entry: Entry, answer: Entry): boolean {
  if (entry.next !== answer.next || entry.next === 'end') return false
  const a = norm(entry.value)
  const b = norm(answer.value)
  if (!a || !b) return false
  if (!Number.isNaN(Number(a)) && !Number.isNaN(Number(b))) return Math.abs(Number(a) - Number(b)) === 1
  const [short, long] = a.length < b.length ? [a, b] : [b, a]
  return long.length - short.length === 1 && [...long].some((_, i) => long.slice(0, i) + long.slice(i + 1) === short)
}

function matching(predictions: Record<string, Entry>, entry: Entry): string[] {
  return Object.entries(predictions)
    .filter(([, predicted]) => sameEntry(predicted, entry))
    .map(([id]) => id)
}
