import { useState } from 'react'
import { Icon } from './Icon.tsx'
import type { Column, Entry, Line } from '../engine/types.ts'

interface Props {
  line: Line | null
  first: boolean
  /** Tips help at the start and after a wrong try, then make room for the code. */
  tips: boolean
  column: Column | undefined
  onSubmit: (entry: Entry) => void
  onEnd: () => void
  /** Undo the choice of line, after a wrong tap. */
  onCancel: () => void
}

/** What to do for this kind of line. It never says which line, or what the answer is. */
const tips = {
  start: 'Skip var and begin. The first line with a number runs first.',
  next: 'The yellow line ran last. Where does the computer go after it?',
  boolean: 'Put the values in. Is it true right now?',
  number: 'Write the value once this line has run.',
  text: 'Write the text once this line has run. The first character is number 1.',
  out: 'Write exactly what appears on the screen.',
}

function Tip({ id }: { id: keyof typeof tips }) {
  return (
    <p className="flex items-start gap-1.5 pt-2 text-sm">
      <Icon name="tip" className="mt-px text-pen" />
      <span><strong>Tip:</strong> {tips[id]}</span>
    </p>
  )
}

// A line that takes a value focuses its box, so a condition focuses its question.
const focusGroup = (el: HTMLDivElement | null) => el?.focus({ preventScroll: true })

const primary = 'min-h-11 rounded bg-pen px-5 font-bold text-white hover:bg-ink'
const secondary = 'min-h-11 rounded border-2 border-pen px-4 font-bold text-pen hover:bg-shade'

export function AnswerBar({ line, first, tips: showTips, column, onSubmit, onEnd, onCancel }: Props) {
  const [value, setValue] = useState('')
  const cancel = (
    <button type="button" className="min-h-11 rounded text-pen underline hover:bg-shade" onClick={onCancel}>
      Change line
    </button>
  )

  if (line === null || line === 'end' || !column) {
    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="grow basis-32 text-lg leading-snug font-bold">{first ? 'Start here: tap the line that runs first.' : 'Which line runs next? Tap it.'}</p>
          {!first && <button type="button" className={secondary} onClick={onEnd}>Program ends</button>}
        </div>
        {showTips && <Tip id={first ? 'start' : 'next'} />}
      </div>
    )
  }

  if (column.kind === 'boolean') {
    return (
      <div role="group" aria-labelledby="ask" tabIndex={-1} ref={focusGroup}>
        <div className="flex flex-wrap items-center justify-between gap-x-3 pb-1">
          <p id="ask" className="text-lg font-bold">Line {line}: {column.label}</p>
          {cancel}
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-3">
          {['True', 'False'].map((v) => (
            <button key={v} type="button" className={secondary} onClick={() => onSubmit({ next: line, value: v })}>{v}</button>
          ))}
        </div>
        {showTips && <Tip id="boolean" />}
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
        <label htmlFor="value" className="text-lg font-bold">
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
          pattern={column.kind === 'number' ? '\\s*-?\\p{Nd}+([.,]\\p{Nd}+)?\\s*' : '.*\\S.*'}
          title={column.kind === 'number' ? 'Type a number.' : 'Type an answer first.'}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="min-h-11 w-0 min-w-0 grow basis-32 rounded border-2 border-control px-3 text-lg text-pen"
        />
        <button type="submit" className={primary}>Check</button>
      </div>
      {showTips && <Tip id={column.id === 'out' ? 'out' : column.kind} />}
    </form>
  )
}
