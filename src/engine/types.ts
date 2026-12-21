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
  /** Also marked correct, e.g. the exam memo's optional final `for` row. */
  alsoAccept?: Entry[]
  /** Only the beliefs that would give a different answer from this same correct state. */
  predictions: Record<string, Entry>
  /** Ordinary slips that give a wrong answer. They are never named as beliefs, and they block naming one. */
  slips: Record<string, Entry>
}

export interface Snippet {
  id: string
  title: string
  code: { n: number | null; text: string }[]
  columns: Column[]
  /** Which column each numbered line writes to. */
  lineColumn: Record<string, string>
  beliefs: string[]
  steps: Step[]
}

export interface Belief {
  id: string
  name: string
  explanation: string
  probe: {
    code: string[]
    question: string
    options: string[]
    correct: number
    /** The option someone holding this belief would pick. */
    believer: number
  }
}
