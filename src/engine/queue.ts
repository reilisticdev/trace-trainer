import type { Snippet, Step } from './types.ts'

/** A confirmed belief waiting to be checked again, on a different snippet. */
export interface Retest {
  belief: string
  from: string
}

export function addRetest(queue: Retest[], belief: string, from: string): Retest[] {
  return [...queue.filter((r) => r.belief !== belief), { belief, from }]
}

/** Call when a step is answered correctly first time. It clears beliefs that step would have caught. */
export function passStep(queue: Retest[], step: Step, snippetId: string): Retest[] {
  return queue.filter((r) => r.from === snippetId || !(r.belief in step.predictions))
}

/** Call when a belief's answer was given twice. A queued retest then has to be passed on another snippet. */
export function failRetest(queue: Retest[], belief: string, snippetId: string): Retest[] {
  return queue.some((r) => r.belief === belief) ? addRetest(queue, belief, snippetId) : queue
}

/** The next snippet after `current` that can retest something queued, if any. */
export function retestSnippet(snippets: Snippet[], queue: Retest[], current: number): number | null {
  for (let offset = 1; offset < snippets.length; offset++) {
    const i = (current + offset) % snippets.length
    if (queue.some((r) => r.from !== snippets[i].id && snippets[i].beliefs.includes(r.belief))) return i
  }
  return null
}
