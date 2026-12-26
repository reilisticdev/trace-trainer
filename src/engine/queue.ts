import type { Snippet } from './types.ts'

/** A confirmed belief waiting to be checked again, on a different snippet. */
export interface Retest {
  belief: string
  from: string
}

export function addRetest(queue: Retest[], belief: string, from: string): Retest[] {
  return [...queue.filter((r) => r.belief !== belief), { belief, from }]
}

/**
 * Call when a step is answered correctly first time. It clears a belief at the last step of the snippet that would
 * catch it, so a mistake that is still to come cannot follow a pass.
 */
export function passStep(queue: Retest[], snippet: Snippet, index: number): Retest[] {
  return queue.filter((r) => r.from === snippet.id || snippet.steps.findLastIndex((s) => r.belief in s.predictions) !== index)
}

/** Call when a belief's answer was given. A queued retest then has to be passed on another snippet. */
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
