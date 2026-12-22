import type { Retest } from './queue.ts'
import type { Belief } from './types.ts'

/** What a learner can choose to show a teacher. Plain text, with no name, mark or date. */
export function summary(beliefs: Belief[], named: string[], queue: Retest[], finished: number, total: number): string {
  const lines = beliefs
    .filter((b) => named.includes(b.id))
    .map((b) =>
      queue.some((r) => r.belief === b.id)
        ? `- May think: ${b.name}. Still to be retested on another snippet.`
        : `- Earlier seemed to think: ${b.name}. Got it right once since, on another snippet.`,
    )
  return ['Trace trainer summary for my teacher', `Snippets finished: ${finished} of ${total}`, ...lines, 'Only ideas the app could name are listed. This is not a mark, and the app can be wrong.'].join('\n')
}
