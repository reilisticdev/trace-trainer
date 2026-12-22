import { sameEntry } from '../src/engine/check.ts'
import type { Entry, Printed, Snippet, Step } from '../src/engine/types.ts'

export type Vars = Record<string, number | string>
export type Value = number | string | boolean

/** One numbered line, written by hand. There is no Delphi interpreter. */
export interface LineDef {
  col: string
  /** The variable this line changes. Condition and output lines change none. */
  sets?: string
  value: (v: Vars, belief?: string) => Value
  /** The working, with the values put in. */
  why?: (v: Vars) => string
  /** Hidden bookkeeping some beliefs need. */
  also?: (v: Vars) => Vars
  /** The line that runs after this one, given the variables once it has run. */
  next: (v: Vars, belief?: string) => number | 'end'
  /** Extra ordinary slips specific to this line. */
  slips?: Record<string, (v: Vars) => Value>
}

export interface Program extends Omit<Snippet, 'steps' | 'lineColumn' | 'prints' | 'wouldPrint'> {
  vars: Vars
  lines: Record<number, LineDef>
  /** The exam memo's optional last `for` row. Delphi leaves the value undefined. */
  finalFor?: Entry
  /** Why the program ends where it does. */
  endWhy?: string
}

interface State {
  at: number
  v: Vars
}

const show = (value: Value) => (typeof value === 'boolean' ? (value ? 'True' : 'False') : String(value))

function exec(lines: Program['lines'], { at, v }: State, belief?: string): { entry: Entry; state: State } {
  const n = at === 0 ? 1 : lines[at].next(v, belief)
  if (n === 'end') return { entry: { next: n }, state: { at, v } }
  const line = lines[n]
  const after = { ...v, ...line.also?.(v) }
  if (line.sets) after[line.sets] = line.value(v) as number | string
  return { entry: { next: n, value: show(line.value(v, belief)) }, state: { at: n, v: after } }
}

/** The program from start to finish, really or as if a belief were how Delphi works. */
function outputs(lines: Program['lines'], vars: Vars, belief?: string): Printed {
  let { at, v }: State = { at: 0, v: vars }
  const shown: string[] = []
  const rows: Entry[] = []
  const seen = new Set<string>()
  for (;;) {
    const n = at === 0 ? 1 : lines[at].next(v, belief)
    if (n === 'end') return { shown, rows: [...rows, { next: n }], ends: true }
    const line = lines[n]
    const value = line.value(v, belief)
    if (line.col === 'out') shown.push(show(value))
    rows.push({ next: n, value: show(value) })
    v = { ...v, ...line.also?.(v), ...(line.sets && { [line.sets]: value as number | string }) }
    at = n
    // The same line with the same values again means it would go round for ever.
    const state = JSON.stringify([at, v])
    if (seen.has(state)) return { shown, rows, ends: false }
    seen.add(state)
  }
}

function slipsFor(lines: Program['lines'], v: Vars, table: Record<string, Set<string>>, answer: Entry, after: State): Record<string, Entry> {
  if (answer.next === 'end') return {}
  const next = answer.next
  const line = lines[next]
  const out: Record<string, Entry> = {}
  const add = (id: string, value: Value) => {
    out[id] = { next, value: show(value) }
  }
  if (line.sets && line.sets in v) add('unchanged', v[line.sets])
  // A wrong True or False is a coin flip, so it can never be evidence for a belief on its own.
  const result = line.value(v)
  if (typeof result === 'boolean') {
    add('true-false', !result)
    out['skipped-condition'] = exec(lines, after).entry
  }
  // Any value already in the table may be copied into this row by mistake.
  for (const [column, values] of Object.entries(table))
    if (typeof result !== 'boolean') for (const value of values) add(`copied-${column}-${value}`, value)
  for (const [id, slip] of Object.entries(line.slips ?? {})) add(id, slip(v))
  return Object.fromEntries(Object.entries(out).filter(([, entry]) => !sameEntry(entry, answer)))
}

export function build({ vars, lines, finalFor, endWhy, ...meta }: Program): Snippet {
  const steps: Step[] = []
  let state: State = { at: 0, v: vars }
  const table: Record<string, Set<string>> = {}
  for (let guard = 0; guard < 200; guard++) {
    const { entry: answer, state: after } = exec(lines, state)
    const predictions: Record<string, Entry> = {}
    for (const belief of meta.beliefs) {
      const wrong = exec(lines, state, belief).entry
      if (!sameEntry(wrong, answer)) predictions[belief] = wrong
    }
    const why = answer.next === 'end' ? endWhy : lines[answer.next].why?.(state.v)
    steps.push({
      answer,
      ...(why && { why }),
      ...(answer.next === 'end' && finalFor ? { alsoAccept: [finalFor] } : {}),
      predictions,
      slips: slipsFor(lines, state.v, table, answer, after),
    })
    const lineColumn = Object.fromEntries(Object.entries(lines).map(([n, line]) => [n, line.col]))
    if (answer.next === 'end')
      return {
        ...meta,
        lineColumn,
        prints: outputs(lines, vars).shown,
        wouldPrint: Object.fromEntries(meta.beliefs.map((b) => [b, outputs(lines, vars, b)])),
        steps,
      }
    state = after
    const column = lines[answer.next].col
    if (answer.value !== 'True' && answer.value !== 'False') (table[column] ??= new Set()).add(answer.value!)
  }
  throw new Error(`${meta.id}: did not finish`)
}
