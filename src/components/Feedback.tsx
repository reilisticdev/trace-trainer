import { useEffect, useRef, useState } from 'react'
import type { Belief, Entry, Snippet } from '../engine/types.ts'

interface Props {
  snippet: Snippet
  answer: Entry
  belief: Belief | undefined
  skippedCondition: boolean
  onContinue: () => void
  /** The student also picked the believer's answer on the short question. */
  onConfirm: (belief: string) => void
}

function describe(snippet: Snippet, entry: Entry) {
  if (entry.next === 'end') return 'the program ends.'
  const column = snippet.columns.find((c) => c.id === snippet.lineColumn[entry.next as number])
  return `line ${entry.next} runs, and ${column?.id === 'out' ? 'the output is' : `${column?.label.replace(' ?', '')} is`} ${entry.value}.`
}

export function Feedback({ snippet, answer, belief, skippedCondition, onContinue, onConfirm }: Props) {
  const [picked, setPicked] = useState<number | null>(null)
  const result = useRef<HTMLDivElement>(null)
  // The panel grows once answered. Bring the verdict into it, and the circled cell back above it.
  useEffect(() => {
    if (picked === null) return
    result.current?.focus()
    const block = matchMedia('(width < 48rem)').matches ? 'start' : 'nearest'
    document.querySelector('[data-wrong]')?.scrollIntoView({ block })
  }, [picked])
  const next = (
    <button type="button" className="mt-3 min-h-11 w-full rounded bg-pen px-5 font-bold text-white hover:bg-ink" onClick={onContinue}>
      Fill in the right row and continue
    </button>
  )

  if (!belief) {
    return (
      <div>
        <p id="verdict" className="font-bold text-marker">
          {skippedCondition ? 'You left out a condition check.' : 'Not quite. I’m not sure why.'}
        </p>
        <p className="mt-2">The right row: {describe(snippet, answer)}</p>
        {next}
      </div>
    )
  }

  const { probe } = belief
  return (
    <div>
      <p id="verdict" className="font-bold text-marker">Not quite. Try this short one.</p>
      <pre className="my-2 bg-shade p-2 font-mono text-[13px]" translate="no">{probe.code.join('\n')}</pre>
      <p className="pb-2 font-bold">{probe.question}</p>
      <div className="grid grid-cols-3 gap-2">
        {probe.options.map((option, i) => (
          <button
            key={option}
            type="button"
            disabled={picked !== null}
            aria-pressed={picked === i}
            className="min-h-11 rounded border-2 border-pen font-bold text-pen enabled:hover:bg-shade aria-pressed:bg-pen aria-pressed:text-white disabled:cursor-default"
            onClick={() => {
              setPicked(i)
              if (i === probe.believer) onConfirm(belief.id)
            }}
          >
            {option}
          </button>
        ))}
      </div>
      {picked !== null && (
        <div className="pt-3" role="status" tabIndex={-1} ref={result}>
          <p className="font-bold">
            {picked === probe.believer
              ? `Likely mix-up: ${belief.name.toLowerCase()}.`
              : picked === probe.correct
                ? 'Correct here, so it may have been a slip.'
                : 'Not that either.'}
          </p>
          <p>{belief.explanation} The answer is {probe.options[probe.correct]}.</p>
          {picked === probe.believer && <p>You’ll see this idea again on another snippet.</p>}
          <p className="mt-2">The right row: {describe(snippet, answer)}</p>
          {next}
        </div>
      )}
    </div>
  )
}
