import { useEffect, useMemo, useRef, useState } from 'react'
import { AnswerBar } from './AnswerBar.tsx'
import { CodeBlock } from './CodeBlock.tsx'
import { Feedback } from './Feedback.tsx'
import { Icon } from './Icon.tsx'
import { FollowTable } from './FollowTable.tsx'
import { RunTable } from './RunTable.tsx'
import { SplitRun } from './SplitRun.tsx'
import { Summary } from './Summary.tsx'
import { TraceTable } from './TraceTable.tsx'
import beliefsJson from '../data/beliefs.json'
import { matchingBeliefs, sameEntry } from '../engine/check.ts'
import { carryOn, exampleMistake, start, submit, type Session } from '../engine/session.ts'
import { split } from '../engine/split.ts'
import type { Belief, Entry, Line, Snippet } from '../engine/types.ts'

const beliefs = beliefsJson as Belief[]

interface Props {
  snippet: Snippet
  onNext: () => void
  nextLabel: string
  /** The step at this index was right first time. Returns the ideas that clears from the retest queue. */
  onPassed: (index: number) => string[]
  /** A belief's answer was given, even once and then corrected, whatever the follow-up question shows. */
  onMissed: (belief: string) => void
  onConfirm: (belief: string) => void
  /** What the learner can choose to show a teacher, once an idea has been named. */
  summary: string | null
  /** The belief to show as a ready-made mistake, for someone who does not know Delphi. */
  example?: string
  /** This page only shows the example. Called to leave it. */
  onLeaveExample?: () => void
  /** Progress on this snippet from earlier. */
  saved: Progress | undefined
  onSave: (progress: Progress) => void
}

export interface Progress {
  session: Session
  stops: number
  /** The option chosen on the open follow-up question. */
  picked: number | null
}

// A second tap in the same place within 400 ms is a double tap, not a new answer. Kept outside the
// component so that it still counts when the snippet changes under the finger.
let lastTap = { time: -1000, x: 0, y: 0 }

export function Tracer({ snippet, onNext, nextLabel, onPassed, onMissed, onConfirm, summary, example: ready, onLeaveExample, saved, onSave }: Props) {
  const [trace, setSession] = useState(saved?.session ?? start)
  // The example is shown in place of the trace, which stays as it was underneath.
  const [example, setExample] = useState(onLeaveExample !== undefined)
  const session = useMemo(() => (example && ready ? exampleMistake(snippet, ready) : trace), [example, ready, snippet, trace])
  const [line, setLine] = useState<Line | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [stops, setStops] = useState(saved?.stops ?? 0)
  const [picked, setPicked] = useState(saved?.picked ?? null)
  const [examplePicked, setExamplePicked] = useState<number | null>(null)
  // The row being watched while the idea runs beside Delphi.
  const [watched, setWatched] = useState<number | null>(null)
  // The step whose runs have been watched to the end or closed, so going on becomes the main button.
  const [seen, setSeen] = useState<number | null>(null)
  useEffect(() => {
    onSave({ session: trace, stops, picked })
  }, [trace, stops, picked])

  const step = snippet.steps[session.index]
  const rows = snippet.steps.slice(0, session.index).map((s) => s.answer)
  const current = rows.at(-1)?.next ?? null
  const shown = session.optional && !step ? [...rows.slice(0, -1), session.optional, ...rows.slice(-1)] : rows
  const said = (e: Entry) => (e.next === 'end' ? 'the program ends' : `line ${e.next} gives ${e.value}`)
  const belief = beliefs.find((b) => b.id === session.stopped?.belief)
  const runs = belief && watched !== null ? split(snippet, belief.id) : null
  const owner = example ? 'Their idea' : 'Your idea'
  const values = snippet.columns.flatMap((c) => {
    const row = rows.findLast((r) => r.next !== 'end' && snippet.lineColumn[r.next] === c.id)
    return row && c.kind !== 'boolean' && c.id !== 'out' ? [{ label: c.label, value: row.value, latest: row === rows.at(-1) }] : []
  })
  const column = typeof line === 'number' ? snippet.columns.find((c) => c.id === snippet.lineColumn[line]) : undefined

  // Ideas from earlier that this trace has now got right, and when.
  const [passed, setPassed] = useState({ ideas: [] as string[], attempt: -1 })

  // The button just used disappears, so put keyboard and screen reader users somewhere useful.
  const dock = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (attempt === 0) return
    if (session.stopped || !step) dock.current?.focus({ preventScroll: true })
    else document.querySelector<HTMLElement>(`[data-line="${current ?? 1}"]`)?.focus()
  }, [attempt, session])

  const watching = watched !== null
  useEffect(() => {
    if (watching) dock.current?.focus({ preventScroll: true })
  }, [watching])

  function showExample(on: boolean) {
    if (!on && onLeaveExample) return onLeaveExample()
    setExample(on)
    setExamplePicked(null)
    setWatched(null)
    setSeen(null)
    setLine(null)
    setAttempt(attempt + 1)
  }

  function send(entry: Entry) {
    const next = submit(snippet, session, entry)
    if (next.stopped && !session.stopped) setStops(stops + 1)
    const cleared = step && next.index > session.index && !session.recheck ? onPassed(session.index) : []
    if (cleared.length) setPassed({ ideas: [...passed.ideas, ...cleared], attempt: attempt + 1 })
    // Naming an idea takes strong evidence, but any answer that fits it, even once, is enough not to call it gone.
    if (step) matchingBeliefs(step, entry).forEach(onMissed)
    setSession(next)
    setLine(null)
    setAttempt(attempt + 1)
  }

  return (
    <div
      // The second tap of a double tap, or a held Enter key, must not answer the next question.
      onClickCapture={(e) => {
        if (e.detail === 0) return // from the keyboard
        const { time, x, y } = lastTap
        // Stepping through a run is meant to be quick, and can be undone.
        const rapid = (e.target as Element).closest('[data-rapid]')
        if (!rapid && e.timeStamp - time < 400 && Math.hypot(e.clientX - x, e.clientY - y) < 30) e.stopPropagation()
        // Blocked taps count too, so tapping on and on cannot get through.
        lastTap = { time: e.timeStamp, x: e.clientX, y: e.clientY }
      }}
      onKeyDownCapture={(e) => {
        if (e.key === 'Enter' && e.repeat) e.preventDefault()
      }}
      className="pb-8 md:grid md:grid-cols-2 md:grid-rows-[auto_1fr] md:items-start md:gap-x-8 md:pb-12 xl:grid-cols-[1.25fr_1fr_1.05fr] xl:grid-rows-none">
      <section className="md:row-span-2 xl:row-span-1">
        {/* Only needed before the first row, so the code gets the space after that. */}
        {trace.index === 0 && !trace.recheck && !example && (
          <div className="pb-3">
            <p className="font-bold">Be the computer. Tap the line that runs next, then give its result.</p>
            <p className="text-pretty">If the app can name the idea behind a mistake, you can watch it run beside Delphi.</p>
            {ready && (
              <button type="button" className="mt-2 min-h-11 rounded border-2 border-pen px-4 font-bold text-pen hover:bg-shade" onClick={() => showExample(true)}>
                Try an example mistake
              </button>
            )}
          </div>
        )}
        <CodeBlock
          code={snippet.code}
          current={runs ? null : current}
          // In an example, mark the line the words are about.
          chosen={example && !runs ? step.answer.next : line}
          marks={runs && watched !== null ? [
            { name: owner, at: runs.rows[watched].idea.line, idea: true },
            { name: 'Delphi', at: runs.rows[watched].real.line, idea: false },
          ] : undefined}
          onChoose={step && !session.stopped ? (n) => setLine(n === line ? null : n) : undefined}
        />
      </section>

      <section className="pt-4 md:col-start-2 md:row-start-2 xl:col-start-3 xl:row-start-1 xl:pt-0">
        {runs && watched !== null ? (
          <FollowTable key="runs" label="Both runs so far" rows={watched}>
            <RunTable rows={runs.rows.slice(0, watched + 1)} owner={owner} />
          </FollowTable>
        ) : (
          <FollowTable key="trace" label="Trace table" rows={shown.length + (session.stopped ? 1 : 0)}>
            <TraceTable snippet={snippet} title={example ? 'Example trace table' : 'Your trace table'} rows={shown} wrong={session.stopped?.entry} />
          </FollowTable>
        )}
      </section>

      <div
        ref={dock}
        data-panel
        tabIndex={-1}
        role="region"
        aria-label="Your answer"
        aria-describedby={session.stopped || !step ? 'verdict' : undefined}
        className="fixed inset-x-0 bottom-0 max-h-[75vh] overflow-y-auto overscroll-contain border-t-2 border-ink bg-page px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:static md:col-start-2 md:row-start-1 md:max-h-none md:rounded md:border-2 md:pb-4 xl:sticky xl:top-4 xl:max-h-[calc(100vh-2rem)] xl:overflow-y-auto">
        <div className="mx-auto max-w-xl wrap-break-word">
          <p role="status" className="font-bold text-marker">
            {session.recheck && !session.stopped && `Not right yet: you said ${said(session.recheck)}. Try that step again: which line runs next, and what does it give?`}
          </p>
          {/* Always here, so a screen reader notices when it fills. */}
          <div role="status">
            {passed.ideas.length > 0 && (passed.attempt === attempt || !step) && (
              <p className="mb-2 rounded border-l-4 border-pass bg-pass-shade px-3 py-2">
                <strong className="text-pass"><Icon name="tick" /> Retest passed.</strong> Earlier it looked as if you thought {passed.ideas.join(', and ')}. This time you didn’t.
              </p>
            )}
          </div>
          {/* On a phone the table is below the code, so repeat the latest value in each column. */}
          {step && !session.stopped && values.length > 0 && (
            <p className="pb-1 text-sm md:hidden">
              Your table now:{' '}
              {values.map(({ label, value, latest }, i) => (
                <span key={label} className={latest ? 'font-bold text-pen' : ''}>{label} {value}{i < values.length - 1 && ', '}</span>
              ))}
            </p>
          )}
          {!step ? (
            <div>
              <p id="verdict" className="pb-2 text-lg font-bold"><Icon name="tick" className="text-pass" /> Trace complete. {stops === 0 ? 'No mistakes stopped you.' : `You were stopped ${stops} ${stops === 1 ? 'time' : 'times'}.`}</p>
              {session.optional && <p className="pb-2">Your last for row is fine. Delphi leaves that value undefined, so it is optional.</p>}
              {snippet.columns.some((c) => c.kind === 'boolean') && snippet.code.some((l) => l.text.includes('for ')) && (
                <p className="pb-3 text-sm">On paper: the DBE’s May/June 2026 memo writes each condition out, such as 2 &lt;= 1 False, and adds one last for row. The app needs neither.</p>
              )}
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))] gap-3">
                <button type="button" className="min-h-11 rounded border-2 border-pen px-3 py-2 leading-tight font-bold text-pen hover:bg-shade" onClick={() => { setSession(start); setStops(0); setPassed({ ideas: [], attempt: -1 }); setAttempt(attempt + 1) }}>
                  Trace it again
                </button>
                <button type="button" className="min-h-11 rounded bg-pen px-3 py-2 leading-tight font-bold text-white hover:bg-ink" onClick={onNext}>
                  {nextLabel}
                </button>
              </div>
              {summary && <Summary text={summary} />}
            </div>
          ) : runs && watched !== null ? (
            <SplitRun
              snippet={snippet}
              rows={runs.rows}
              at={runs.at}
              row={watched}
              why={belief!.why}
              owner={owner}
              later={session.index > runs.at && !sameEntry(session.stopped!.entry, runs.rows[runs.at].idea.entry ?? { next: 'end' })}
              onRow={setWatched}
              onClose={() => {
                setSeen(session.index)
                setWatched(null)
              }}
            />
          ) : session.stopped ? (
            <Feedback
              key={example ? 'example' : session.index}
              snippet={snippet}
              step={step}
              skippedCondition={session.stopped.skippedCondition}
              belief={belief}
              example={example}
              picked={example ? examplePicked : picked}
              onPick={(option) => {
                if (example) return setExamplePicked(option)
                setPicked(option)
                if (belief && option === belief.probe.believer) onConfirm(belief.id)
              }}
              seen={seen === session.index}
              onWatch={() => {
                if (belief) setWatched(split(snippet, belief.id).at - 1)
              }}
              continueLabel={onLeaveExample ? 'Open the app' : example ? 'Start my own trace' : 'Fill in the right row and continue'}
              onContinue={() => {
                if (example) return showExample(false)
                setSession(carryOn(session))
                setPicked(null)
                setAttempt(attempt + 1)
              }}
            />
          ) : (
            <AnswerBar
              key={`${attempt}-${line}`}
              line={line}
              first={session.index === 0}
              tips={session.index < 5 || session.recheck !== null}
              column={column}
              onSubmit={send}
              onEnd={() => send({ next: 'end' })}
              onCancel={() => {
                document.querySelector<HTMLElement>(`[data-line="${line}"]`)?.focus()
                setLine(null)
              }}
            />
          )}
        </div>
      </div>
    </div>
  )
}
