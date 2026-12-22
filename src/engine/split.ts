import { sameEntry } from './check.ts'
import type { Entry, Line, Snippet } from './types.ts'

/** One run's side of a row. */
export interface Lane {
  /** The line being run, or waited at. */
  line: Line
  entry?: Entry
  /** No entry: the other run is busy with lines this one does not run, or this one is over. */
  state: 'runs' | 'waits' | 'over' | 'loops'
}

export interface SplitRow {
  idea: Lane
  real: Lane
}

/**
 * Lines up a program as Delphi runs it with the same program run as if the belief were true.
 * Rows that run the same line sit side by side, so an extra or missing pass shows as one run waiting.
 */
export function split(snippet: Snippet, belief: string): { rows: SplitRow[]; at: number } {
  const real = snippet.steps.map((s) => s.answer).filter((e) => e.next !== 'end')
  const { rows, ends } = snippet.wouldPrint[belief]
  const idea = rows.filter((e) => e.next !== 'end')

  // best[i][j] is the best pairing of what is left of each run. Equal values break ties.
  const best = Array.from({ length: idea.length + 1 }, () => new Array<number>(real.length + 1).fill(0))
  const pair = (i: number, j: number) => (idea[i].next === real[j].next ? (sameEntry(idea[i], real[j]) ? 3 : 2) + best[i + 1][j + 1] : -1)
  for (let i = idea.length - 1; i >= 0; i--)
    for (let j = real.length - 1; j >= 0; j--) best[i][j] = Math.max(pair(i, j), best[i + 1][j], best[i][j + 1])

  const out: SplitRow[] = []
  const runs = (entry: Entry): Lane => ({ line: entry.next, entry, state: 'runs' })
  const rest = (list: Entry[], next: number, finishes: boolean): Lane =>
    next < list.length
      ? { line: list[next].next, state: 'waits' }
      : finishes
        ? { line: 'end', state: 'over' }
        : { line: list.at(-1)!.next, state: 'loops' }
  let [i, j] = [0, 0]
  while (i < idea.length || j < real.length) {
    if (i < idea.length && j < real.length && pair(i, j) === best[i][j]) out.push({ idea: runs(idea[i++]), real: runs(real[j++]) })
    else if (j >= real.length || (i < idea.length && best[i + 1][j] === best[i][j])) out.push({ idea: runs(idea[i++]), real: rest(real, j, true) })
    else out.push({ idea: rest(idea, i, ends), real: runs(real[j++]) })
  }
  out.push({ idea: rest(idea, i, ends), real: rest(real, j, true) })
  return { rows: out, at: out.findIndex((r) => !agrees(r)) }
}

export const agrees = ({ idea, real }: SplitRow) =>
  idea.state === real.state && (!idea.entry || !real.entry || sameEntry(idea.entry, real.entry))

/** What a run has printed up to and including a row. */
export function printedBy(snippet: Snippet, lanes: Lane[]): string[] {
  return lanes.flatMap(({ entry }) => (entry && snippet.lineColumn[entry.next] === 'out' ? [entry.value!] : []))
}
