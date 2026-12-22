import { useRef, useState } from 'react'
import { SnippetNav } from './components/SnippetNav.tsx'
import { Tracer, type Progress } from './components/Tracer.tsx'
import snippetsJson from './data/snippets.json'
import beliefsJson from './data/beliefs.json'
import { restore } from './engine/session.ts'
import { addRetest, failRetest, passStep, retestSnippet } from './engine/queue.ts'
import type { Snippet } from './engine/types.ts'
import { read, write } from './storage.ts'
import { useRetests } from './useRetests.ts'

const snippets = snippetsJson as unknown as Snippet[]
const progressKey = 'trace-trainer.progress'

/** Saved traces by snippet id, and the snippet that was open. */
function loadProgress(): { open: number; traces: Record<string, Progress> } {
  const saved = (read(progressKey) ?? {}) as { open?: unknown; traces?: Record<string, Partial<Progress> | null> }
  const traces: Record<string, Progress> = {}
  for (const snippet of snippets) {
    const trace = saved.traces?.[snippet.id]
    const session = restore(snippet, trace?.session)
    const whole = (n: unknown) => (Number.isInteger(n) && Number(n) >= 0 ? Number(n) : null)
    if (session) traces[snippet.id] = { session, stops: whole(trace?.stops) ?? 0, picked: session.stopped && whole(trace?.picked) }
  }
  return { open: Math.max(0, snippets.findIndex((s) => s.id === saved.open)), traces }
}

export function App() {
  const [saved] = useState(loadProgress)
  const [index, setIndex] = useState(saved.open)
  const snippet = snippets[index]
  const [retests, setRetests] = useRetests()
  const retest = retestSnippet(snippets, retests, index)
  const waiting = beliefsJson.filter((b) => retests.some((r) => r.belief === b.id))

  // Kept across snippets and reloads, so a wrong tap or a refresh loses nothing.
  const progress = useRef(saved.traces)
  const finished = () => snippets.filter((s) => progress.current[s.id]?.session.index === s.steps.length).map((s) => s.id)
  const [done, setDone] = useState(finished)

  function open(i: number) {
    setIndex(i)
    window.scrollTo(0, 0)
  }

  function moveOn(i: number) {
    // Carry on with an unfinished trace, unless it is finished or already past what needs retesting.
    const { id, steps } = snippets[i]
    const ahead = steps.slice(progress.current[id]?.session.index ?? 0)
    const useful = retest === null || ahead.some((s) => retests.some((r) => r.from !== id && r.belief in s.predictions))
    if (ahead.length === 0 || !useful) delete progress.current[id]
    open(i)
    document.getElementById('snippet')?.focus()
  }

  return (
    <main className="mx-auto max-w-5xl px-4 pt-3 xl:max-w-7xl">
      <header className="flex flex-wrap items-center gap-x-8 gap-y-2 border-b-2 border-ink pb-3">
        <h1 className="text-xl font-bold">Trace trainer</h1>
        <div className="grow basis-72">
          <SnippetNav snippets={snippets} open={index} done={done} retest={retest} onOpen={open} />
        </div>
      </header>
      <h2 id="snippet" tabIndex={-1} className="pt-3 pb-1 text-2xl font-bold">{snippet.title}</h2>
      {waiting.length > 0 && (
        <p className="pb-2 text-sm">
          To check again: {waiting.length} {waiting.length === 1 ? 'idea' : 'ideas'} from earlier, on another snippet.
        </p>
      )}
      <Tracer
        key={snippet.id}
        snippet={snippet}
        nextLabel={retest === null ? 'Next snippet' : `Retest: ${snippets[retest].title.toLowerCase()}`}
        onNext={() => moveOn(retest ?? (index + 1) % snippets.length)}
        saved={progress.current[snippet.id]}
        onSave={(p) => {
          progress.current[snippet.id] = p
          setDone((old) => (old.join() === finished().join() ? old : finished()))
          write(progressKey, { open: snippet.id, traces: progress.current })
        }}
        hasExample={index === 0}
        onPassed={(step) => {
          const left = passStep(retests, step, snippet.id)
          setRetests(left)
          return beliefsJson.filter((b) => retests.some((r) => r.belief === b.id) && !left.some((r) => r.belief === b.id)).map((b) => b.name)
        }}
        onMissed={(belief) => setRetests((q) => failRetest(q, belief, snippet.id))}
        onConfirm={(belief) => setRetests((q) => addRetest(q, belief, snippet.id))}
      />
    </main>
  )
}
