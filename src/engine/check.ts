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
export const matchingSlips = (step: Step, entry: Entry) => matching(step.slips, entry)

function matching(predictions: Record<string, Entry>, entry: Entry): string[] {
  return Object.entries(predictions)
    .filter(([, predicted]) => sameEntry(predicted, entry))
    .map(([id]) => id)
}
