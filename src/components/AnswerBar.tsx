import { useState } from 'react'
import type { Column, Entry, Line } from '../engine/types.ts'

interface Props {
  line: Line | null
  first: boolean
  column: Column | undefined
  onSubmit: (entry: Entry) => void
  onEnd: () => void
}

const primary = 'min-h-11 rounded bg-pen px-5 font-bold text-white hover:bg-ink'
const secondary = 'min-h-11 rounded border-2 border-pen px-5 font-bold text-pen hover:bg-shade'

export function AnswerBar({ line, first, column, onSubmit, onEnd }: Props) {
  const [value, setValue] = useState('')

  if (line === null || line === 'end' || !column) {
    return (
      <div className="flex items-center justify-between gap-3">
        <p className="font-bold">{first ? 'Start here: tap the line that runs first.' : 'Which line runs next? Tap it.'}</p>
        <button type="button" className={`${secondary} shrink-0 whitespace-nowrap`} onClick={onEnd}>Program ends</button>
      </div>
    )
  }

  if (column.kind === 'boolean') {
    return (
      <fieldset>
        <legend className="pb-2 font-bold">Line {line}: {column.label}</legend>
        <div className="grid grid-cols-2 gap-3">
          {['True', 'False'].map((v) => (
            <button key={v} type="button" className={secondary} onClick={() => onSubmit({ next: line, value: v })}>{v}</button>
          ))}
        </div>
      </fieldset>
    )
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (value.trim()) onSubmit({ next: line, value: value.trim() })
      }}
    >
      <label htmlFor="value" className="block pb-2 font-bold">
        Line {line}: {column.id === 'out' ? 'what is shown?' : `${column.label} becomes?`}
      </label>
      <div className="flex gap-3">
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
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="min-h-11 w-full min-w-0 rounded border-2 border-control px-3 text-lg text-pen"
        />
        <button type="submit" className={primary}>Check</button>
      </div>
    </form>
  )
}
