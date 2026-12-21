import type { Entry, Step } from './types.ts'

const norm = (v: string | undefined) => (v ?? '').trim().toLowerCase()

export function sameEntry(a: Entry, b: Entry): boolean {
  if (a.next !== b.next) return false
  return a.next === 'end' || norm(a.value) === norm(b.value)
}

export function isCorrect(step: Step, entry: Entry): boolean {
  return [step.answer, ...(step.alsoAccept ?? [])].some((ok) => sameEntry(ok, entry))
}

export function matchingBeliefs(step: Step, entry: Entry): string[] {
  return Object.entries(step.predictions)
    .filter(([, predicted]) => sameEntry(predicted, entry))
    .map(([id]) => id)
}
