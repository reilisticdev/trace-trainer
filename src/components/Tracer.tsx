import { useEffect, useMemo, useRef, useState } from 'react'
import { AnswerBar } from './AnswerBar.tsx'
import { CodeBlock } from './CodeBlock.tsx'
import { Feedback } from './Feedback.tsx'
import { TraceTable } from './TraceTable.tsx'
import beliefsJson from '../data/beliefs.json'
import { carryOn, exampleMistake, start, submit, type Session } from '../engine/session.ts'
import type { Belief, Entry, Line, Snippet, Step } from '../engine/types.ts'

const beliefs = beliefsJson as Belief[]

interface Props {
  snippet: Snippet
  onNext: () => void
  nextLabel: string
  onPassed: (step: Step) => void
  onConfirm: (belief: string) => void
  /** Offer a ready-made mistake, for someone who does not know Delphi. */
  hasExample: boolean
  /** Progress on this snippet from earlier. */
  saved: Progress | undefined
  onSave: (progress: Progress) => void
}

export interface Progress {
  session: Session
  stops: number
}

export function Tracer({ snippet, onNext, nextLabel, onPassed, onConfirm, hasExample, saved, onSave }: Props) {
  const [trace, setSession] = useState(saved?.session ?? start)
  // The example is shown in place of the trace, which stays as it was underneath.
  const [example, setExample] = useState(false)
  const session = useMemo(() => (example ? exampleMistake(snippet) : trace), [example, snippet, trace])
  const [line, setLine] = useState<Line | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [stops, setStops] = useState(saved?.stops ?? 0)
  useEffect(() => {
    onSave({ session: trace, stops })
  }, [trace, stops])

  const step = snippet.steps[session.index]
  const rows = snippet.steps.slice(0, session.index).map((s) => s.answer)
  const current = rows.at(-1)?.next ?? null
  const shown = session.optional && !step ? [...rows.slice(0, -1), session.optional, ...rows.slice(-1)] : rows
  const said = (e: Entry) => (e.next === 'end' ? 'the program ends' : `line ${e.next}, ${e.value}`)
  const column = typeof line === 'number' ? snippet.columns.find((c) => c.id === snippet.lineColumn[line]) : undefined

  // The button just used disappears, so put keyboard and screen reader users somewhere useful.
  const dock = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (attempt === 0) return
    if (session.stopped || !step) dock.current?.focus({ preventScroll: true })
    else document.querySelector<HTMLElement>(`[data-line="${current ?? 1}"]`)?.focus()
  }, [attempt, session])

  // A second tap in the same place within 400 ms is a double tap, not a new answer.
  const tap = useRef({ time: -1000, x: 0, y: 0 })

  function showExample(on: boolean) {
    setExample(on)
    setLine(null)
    setAttempt(attempt + 1)
  }

  function send(entry: Entry) {
    const next = submit(snippet, session, entry)
    if (next.stopped && !session.stopped) setStops(stops + 1)
    if (step && next.index > session.index && !session.recheck) onPassed(step)
    setSession(next)
    setLine(null)
    setAttempt(attempt + 1)
  }

  return (
    <div
      // The second tap of a double tap, or a held Enter key, must not answer the next question.
      onClickCapture={(e) => {
        if (e.detail === 0) return // from the keyboard
        const { time, x, y } = tap.current
        if (e.timeStamp - time < 400 && Math.hypot(e.clientX - x, e.clientY - y) < 30) e.stopPropagation()
        else tap.current = { time: e.timeStamp, x: e.clientX, y: e.clientY }
      }}
      onKeyDownCapture={(e) => {
        if (e.key === 'Enter' && e.repeat) e.preventDefault()
      }}
      className="pb-[80vh] md:grid md:grid-cols-2 md:grid-rows-[auto_1fr] md:items-start md:gap-x-8 md:pb-12">
      <section className="md:row-span-2">
        {hasExample && !example && (
          <button type="button" className="mb-2 min-h-11 rounded border-2 border-pen px-4 font-bold text-pen hover:bg-shade" onClick={() => showExample(true)}>
            Try an example mistake
          </button>
        )}
        <CodeBlock
          code={snippet.code}
          current={current}
          chosen={line}
          onChoose={step && !session.stopped ? setLine : undefined}
        />
      </section>

      <section className="pt-4 md:col-start-2 md:row-start-2">
        <TraceTable snippet={snippet} title={example ? 'Example trace table' : 'Your trace table'} rows={shown} wrong={session.stopped?.entry} />
      </section>

      <div
        ref={dock}
        tabIndex={-1}
        role="region"
        aria-label="Your answer"
        aria-describedby={session.stopped || !step ? 'verdict' : undefined}
        className="fixed inset-x-0 bottom-0 max-h-[75vh] overflow-y-auto overscroll-contain border-t-2 border-ink bg-page px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:static md:col-start-2 md:row-start-1 md:max-h-none md:rounded md:border-2 md:pb-4">
        <div className="mx-auto max-w-xl">
          <p role="status" className="font-bold text-marker">
            {session.recheck && !session.stopped && `Not right yet: you said ${said(session.recheck)}. Try that step again.`}
          </p>
          {!step ? (
            <div>
              <p id="verdict" className="pb-2 font-bold">Trace complete. {stops === 0 ? 'No mistakes stopped you.' : `You were stopped ${stops} ${stops === 1 ? 'time' : 'times'}.`}</p>
              {session.optional && <p className="pb-2">Your last for row is fine. Delphi leaves that value undefined, so it is optional.</p>}
              <div className="grid grid-cols-2 gap-3">
                <button type="button" className="min-h-11 rounded border-2 border-pen font-bold text-pen hover:bg-shade" onClick={() => { setSession(start); setStops(0); setAttempt(attempt + 1) }}>
                  Trace it again
                </button>
                <button type="button" className="min-h-11 rounded bg-pen font-bold text-white hover:bg-ink" onClick={onNext}>
                  {nextLabel}
                </button>
              </div>
            </div>
          ) : session.stopped ? (
            <Feedback
              key={example ? 'example' : session.index}
              snippet={snippet}
              answer={step.answer}
              skippedCondition={session.stopped.skippedCondition}
              belief={beliefs.find((b) => b.id === session.stopped?.belief)}
              example={example}
              onContinue={() => {
                if (example) return showExample(false)
                setSession(carryOn(session))
                setAttempt(attempt + 1)
              }}
              onConfirm={(belief) => !example && onConfirm(belief)}
            />
          ) : (
            <AnswerBar
              key={`${attempt}-${line}`}
              line={line}
              first={session.index === 0}
              column={column}
              onSubmit={send}
              onEnd={() => send({ next: 'end' })}
            />
          )}
        </div>
      </div>
    </div>
  )
}
