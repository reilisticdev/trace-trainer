import { useState } from 'react'
import type { Column, Entry, Line } from '../engine/types.ts'

interface Props {
  line: Line | null
  first: boolean
  column: Column | undefined
  onSubmit: (entry: Entry) => void
  onEnd: () => void
  /** Undo the choice of line, after a wrong tap. */
  onCancel: () => void
}

const primary = 'min-h-11 rounded bg-pen px-5 font-bold text-white hover:bg-ink'
const secondary = 'min-h-11 rounded border-2 border-pen px-4 font-bold text-pen hover:bg-shade'

export function AnswerBar({ line, first, column, onSubmit, onEnd, onCancel }: Props) {
  const [value, setValue] = useState('')
  const cancel = (
    <button type="button" className="min-h-11 rounded text-pen underline hover:bg-shade" onClick={onCancel}>
      Change line
    </button>
  )

  if (line === null || line === 'end' || !column) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="grow basis-32 font-bold">{first ? 'Start here: tap the line that runs first.' : 'Which line runs next? Tap it.'}</p>
        <button type="button" className={secondary} onClick={onEnd}>Program ends</button>
      </div>
    )
  }

  if (column.kind === 'boolean') {
    return (
      <div role="group" aria-labelledby="ask">
        <div className="flex flex-wrap items-center justify-between gap-x-3 pb-1">
          <p id="ask" className="font-bold">Line {line}: {column.label}</p>
          {cancel}
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-3">
          {['True', 'False'].map((v) => (
            <button key={v} type="button" className={secondary} onClick={() => onSubmit({ next: line, value: v })}>{v}</button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (value.trim()) onSubmit({ next: line, value: value.trim() })
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 pb-1">
        <label htmlFor="value" className="font-bold">
          Line {line}: {column.id === 'out' ? 'what is shown?' : `${column.label} becomes?`}
        </label>
        {cancel}
      </div>
      <div className="flex flex-wrap gap-3">
        <input
          id="value"
          name="value"
          inputMode={column.kind === 'number' ? 'numeric' : 'text'}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          autoFocus
          maxLength={24}
          required
          pattern=".*\S.*"
          title="Type an answer first."
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="min-h-11 w-0 min-w-0 grow basis-32 rounded border-2 border-control px-3 text-lg text-pen"
        />
        <button type="submit" className={primary}>Check</button>
      </div>
    </form>
  )
}
