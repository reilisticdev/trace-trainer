export type Line = number | 'end'

/** One thing the student does: say which line runs next and what it changes. */
export interface Entry {
  next: Line
  value?: string
}

export interface Column {
  id: string
  label: string
  kind: 'number' | 'boolean' | 'text'
}

export interface Step {
  answer: Entry
  /** The working behind the answer, such as "12 + 3". */
  why?: string
  /** Also marked correct, e.g. the exam memo's optional final `for` row. */
  alsoAccept?: Entry[]
  /** Only the beliefs that would give a different answer from this same correct state. */
  predictions: Record<string, Entry>
  /** Ordinary slips that give a wrong answer. They are never named as beliefs, and they block naming one. */
  slips: Record<string, Entry>
}

export interface Printed {
  shown: string[]
  /** Every row it would run, each wrong value carried forward. */
  rows: Entry[]
  /** False if it would go round for ever. */
  ends: boolean
}

export interface Snippet {
  id: string
  title: string
  code: { n: number | null; text: string }[]
  columns: Column[]
  /** Which column each numbered line writes to. */
  lineColumn: Record<string, string>
  beliefs: string[]
  /** What the program really prints, and what it would print if each belief were true. */
  prints: string[]
  wouldPrint: Record<string, Printed>
  steps: Step[]
}

export interface Belief {
  /** What happened in the ready-made example, in plain words. */
  example: string
  id: string
  name: string
  explanation: string
  /** Why the two runs split, shown on the row where they do. True on every snippet that has this belief. */
  why: string
  probe: {
    code: string[]
    question: string
    options: string[]
    correct: number
    /** The option someone holding this belief would pick. */
    believer: number
  }
}
