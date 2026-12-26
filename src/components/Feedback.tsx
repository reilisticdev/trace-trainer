import { useEffect, useRef } from 'react'
import { Icon } from './Icon.tsx'
import { reveal } from './TraceTable.tsx'
import type { Belief, Snippet, Step } from '../engine/types.ts'

interface Props {
  snippet: Snippet
  step: Step
  belief: Belief | undefined
  skippedCondition: boolean
  /** This is the ready-made mistake, not the student's own. */
  example: boolean
  /** The option chosen on the short question, if any. */
  picked: number | null
  onPick: (option: number) => void
  /** The runs have been watched, so going on is now the main button. */
  seen: boolean
  /** Step through the student's idea beside Delphi. */
  onWatch: () => void
  continueLabel: string
  onContinue: () => void
}

function describe(snippet: Snippet, { answer: entry, why }: Pick<Step, 'answer' | 'why'>) {
  if (entry.next === 'end') return `the program ends${why ? `, because ${why}` : ''}.`
  const column = snippet.columns.find((c) => c.id === snippet.lineColumn[entry.next as number])
  return `line ${entry.next} runs, and ${column?.id === 'out' ? 'the output is' : `${column?.label.replace(' ?', '')} is`} ${entry.value}${why ? ` (${why})` : ''}.`
}

export function Feedback({ snippet, step, belief, skippedCondition, example, picked, onPick, seen, onWatch, continueLabel, onContinue }: Props) {
  const result = useRef<HTMLDivElement>(null)
  // The panel grows once answered. Bring the verdict into it, and the circled cell back above it.
  useEffect(() => {
    if (picked === null) return
    result.current?.focus()
    reveal(document.querySelector('[data-wrong]'))
  }, [picked])
  const named = belief && picked === belief.probe.believer
  // The example always goes on to the two runs, whichever answer is tried.
  const watch = named || (belief && example && picked !== null)
  const main = 'bg-pen text-white hover:bg-ink'
  const other = 'border-2 border-pen text-pen hover:bg-shade'
  const next = (
    <button
      type="button"
      className={`mt-3 min-h-11 w-full rounded px-5 font-bold ${watch && !seen ? other : main}`}
      onClick={onContinue}
    >
      {continueLabel}
    </button>
  )

  if (!belief) {
    return (
      <div>
        <p id="verdict" className="font-bold text-marker">
          {skippedCondition ? 'You left out a condition check.' : 'Not quite. I’m not sure why.'}
        </p>
        <p className="mt-2">The right row: {describe(snippet, step)}</p>
        {next}
      </div>
    )
  }

  const { probe } = belief
  return (
    <div>
      <p id="verdict" className="font-bold text-marker">
        {example ? 'Example: a learner gave this wrong answer twice.' : picked === null ? 'Not quite. Try this short one.' : 'That row was not quite right.'}
      </p>
      {example && (
        <p>
          {belief.id === 'while-runs-first' ? `Line 4 checks ${step.why}, which is False, so line 5 should not run. The learner ran it anyway.` : `They said: ${describe(snippet, { answer: step.predictions[belief.id] })} Right: ${describe(snippet, step)}`} To
          find out why, the app asks a short question. <strong>Choose {probe.options[probe.believer]}</strong>, as that learner would.
        </p>
      )}
      <pre className="my-2 bg-shade p-2 font-mono text-[0.8125rem] whitespace-pre-wrap" translate="no">{probe.code.join('\n')}</pre>
      <p className="pb-2 font-bold">{probe.question}</p>
      <div className="grid grid-cols-3 gap-2">
        {probe.options.map((option, i) => (
          <button
            key={option}
            type="button"
            disabled={picked !== null}
            aria-pressed={picked === i}
            className={`flex min-h-11 min-w-0 flex-wrap items-center justify-center gap-x-1.5 rounded border-2 font-bold disabled:cursor-default ${
              picked === null
                ? 'border-pen text-pen hover:bg-shade'
                : i === probe.correct
                  ? 'border-pass bg-pass-shade text-pass'
                  : i === picked
                    ? 'border-marker text-marker'
                    : 'border-rule text-control'
            }`}
            onClick={() => onPick(i)}
          >
            {option}
            {picked !== null && i === probe.correct && <Icon name="tick" />}
            {picked === i && i !== probe.correct && <Icon name="cross" />}
            {picked !== null && i === probe.correct && <span className="sr-only">, right answer</span>}
          </button>
        ))}
      </div>
      {picked !== null && (
        <div className="space-y-2 pt-3" role="status" tabIndex={-1} ref={result}>
          <p className="font-bold">
            {example && !named
              ? `${picked === probe.correct ? 'That is right.' : 'Not that one.'} The learner chose ${probe.options[probe.believer]}, so they may think that ${belief.name}.`
              : picked === probe.believer
              ? `You may be thinking that ${belief.name}.`
              : picked === probe.correct
                ? 'Correct here, so it may have been a slip.'
                : 'Not that either.'}
          </p>
          <p>{belief.explanation}</p>
          {watch && (
            <button type="button" className={`mt-2 min-h-11 w-full rounded px-3 py-2 leading-tight font-bold ${seen ? other : main}`} onClick={onWatch}>
              {example ? 'Watch that idea run beside Delphi' : 'Watch your idea run beside Delphi'}
            </button>
          )}
          {!watch && <p>The right row: {describe(snippet, step)}</p>}
          {next}
        </div>
      )}
    </div>
  )
}
