import type { Entry } from '../src/engine/types.ts'
import { sameEntry } from '../src/engine/check.ts'
import type { Snippet, Step } from '../src/engine/types.ts'

/**
 * A snippet written by hand as "run the next line". There is no Delphi interpreter:
 * each program is a few lines of TypeScript, checked against compiled Pascal.
 */
export interface Program<S> extends Omit<Snippet, 'steps'> {
  init: S
  /** Runs one line from `state`, under a wrong belief if given. */
  exec: (state: S, belief?: string) => { entry: Entry; state: S }
  alsoAccept?: (state: S) => Entry[] | undefined
  /** Ordinary slips possible from `state`, when the correct answer is `answer`. */
  slips: (state: S, answer: Entry, after: S) => Record<string, Entry>
}

export function build<S>(program: Program<S>): Snippet {
  const { init, exec, alsoAccept, slips, ...meta } = program
  const steps: Step[] = []
  let state = init
  for (let guard = 0; guard < 200; guard++) {
    const { entry: answer, state: after } = exec(state)
    const predictions: Record<string, Entry> = {}
    for (const belief of meta.beliefs) {
      const wrong = exec(state, belief).entry
      if (!sameEntry(wrong, answer)) predictions[belief] = wrong
    }
    const rivals = Object.entries(slips(state, answer, after)).filter(([, e]) => !sameEntry(e, answer))
    steps.push({ answer, alsoAccept: alsoAccept?.(state), predictions, slips: Object.fromEntries(rivals) })
    if (answer.next === 'end') return { ...meta, steps }
    state = after
  }
  throw new Error(`${meta.id}: did not finish`)
}
