import { useState } from 'react'
import { AnswerBar } from './components/AnswerBar.tsx'
import { CodeBlock } from './components/CodeBlock.tsx'
import { Feedback } from './components/Feedback.tsx'
import { TraceTable } from './components/TraceTable.tsx'
import beliefsJson from './data/beliefs.json'
import snippetsJson from './data/snippets.json'
import { carryOn, start, submit } from './engine/session.ts'
import type { Belief, Entry, Line, Snippet } from './engine/types.ts'

const snippet = (snippetsJson as unknown as Snippet[])[0]
const beliefs = beliefsJson as Belief[]

export function App() {
  const [session, setSession] = useState(start)
  const [line, setLine] = useState<Line | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [stops, setStops] = useState(0)

  const step = snippet.steps[session.index]
  const rows = snippet.steps.slice(0, session.index).map((s) => s.answer)
  const current = rows.at(-1)?.next ?? null
  const column = typeof line === 'number' ? snippet.columns.find((c) => c.id === snippet.lineColumn[line]) : undefined

  function send(entry: Entry) {
    const next = submit(snippet, session, entry)
    if (next.stopped && !session.stopped) setStops(stops + 1)
    setSession(next)
    setLine(null)
    setAttempt(attempt + 1)
  }

  return (
    <main className="mx-auto max-w-5xl px-4 pt-3 pb-72 md:grid md:grid-cols-2 md:gap-8 md:pb-48">
      <section>
        <h1 className="pb-2 text-xl font-bold">{snippet.title}</h1>
        <CodeBlock
          code={snippet.code}
          current={current}
          chosen={line}
          onChoose={step && !session.stopped ? setLine : undefined}
        />
      </section>

      <section className="pt-4 md:pt-9">
        <TraceTable snippet={snippet} rows={rows} wrong={session.stopped?.entry} />
      </section>

      <div className="fixed inset-x-0 bottom-0 max-h-[60vh] overflow-y-auto overscroll-contain border-t-2 border-ink bg-page px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-xl">
          <p role="status" className="font-bold text-marker">
            {session.recheck && !session.stopped &&
              (session.recheck.next === step?.answer.next ? 'Check that value again.' : 'Check which line runs next.')}
          </p>
          {!step ? (
            <div>
              <p className="pb-2 font-bold">Trace complete. {stops === 0 ? 'No mistakes stopped you.' : `You were stopped ${stops} ${stops === 1 ? 'time' : 'times'}.`}</p>
              <button type="button" className="min-h-11 w-full rounded bg-pen font-bold text-white" onClick={() => { setSession(start); setStops(0) }}>
                Trace it again
              </button>
            </div>
          ) : session.stopped ? (
            <Feedback
              key={session.index}
              snippet={snippet}
              answer={step.answer}
              belief={beliefs.find((b) => b.id === session.stopped?.belief)}
              onContinue={() => setSession(carryOn(session))}
            />
          ) : (
            <AnswerBar
              key={`${attempt}-${line}`}
              line={line}
              column={column}
              onSubmit={send}
              onEnd={() => send({ next: 'end' })}
            />
          )}
        </div>
      </div>
    </main>
  )
}
