import { useEffect, useRef, useState } from 'react'
import { SnippetNav } from './components/SnippetNav.tsx'
import { Teachers } from './components/Teachers.tsx'
import { Tracer, type Progress } from './components/Tracer.tsx'
import snippetsJson from './data/snippets.json'
import beliefsJson from './data/beliefs.json'
import { firstShows, restore } from './engine/session.ts'
import { addRetest, failRetest, passStep, retestSnippet } from './engine/queue.ts'
import { summary } from './engine/summary.ts'
import type { Belief, Snippet } from './engine/types.ts'
import { read, write } from './storage.ts'
import { useNamed, useRetests } from './useRetests.ts'

const snippets = snippetsJson as unknown as Snippet[]
const beliefs = beliefsJson as Belief[]
const progressKey = 'trace-trainer.progress'
const finishedKey = 'trace-trainer.finished'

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

/** The app, the page for teachers at #teachers, or one idea shown as an example at #idea-<belief id>. */
export function App() {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const update = () => setHash(location.hash)
    addEventListener('hashchange', update)
    return () => removeEventListener('hashchange', update)
  }, [])
  const teachers = hash === '#teachers'
  const idea = beliefs.find((b) => hash === `#idea-${b.id}`)
  const away = teachers || idea !== undefined
  const was = useRef(away)
  useEffect(() => {
    if (was.current && !away) document.getElementById('snippet')?.focus()
    was.current = away
  }, [away])
  if (idea) return <Idea key={idea.id} belief={idea} />
  return (
    <>
      {teachers && <Teachers snippets={snippets} beliefs={beliefs} />}
      {/* Hidden, not removed, so a half-finished answer is still there on the way back. */}
      <div hidden={teachers}><Trainer /></div>
    </>
  )
}

/** One idea as a ready-made mistake, to link to or show a class. Nothing here touches the learner's own trace. */
function Idea({ belief }: { belief: Belief }) {
  const { snippet } = firstShows(snippets, belief.id)
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    window.scrollTo(0, 0)
    title.current?.focus()
  }, [])
  return (
    <main className="group mx-auto max-w-5xl px-4 pt-3 xl:max-w-7xl">
      <header className="flex flex-wrap items-center justify-between gap-x-8 border-b-2 border-ink pb-1">
        <p className="text-xl font-bold">Trace trainer</p>
        <a href="#" className="inline-flex min-h-11 items-center font-bold text-pen underline">Open the app</a>
      </header>
      <h1 id="snippet" ref={title} tabIndex={-1} className="pt-3 pb-1 text-2xl font-bold text-balance">Example mistake: {snippet.title}</h1>
      <Tracer
        snippet={snippet}
        example={belief.id}
        onLeaveExample={() => { location.hash = '' }}
        nextLabel=""
        onNext={() => {}}
        saved={undefined}
        onSave={() => {}}
        onPassed={() => []}
        onMissed={() => {}}
        onConfirm={() => {}}
        summary={null}
      />
      <footer className="border-t border-rule pt-2 pb-[80vh] text-sm md:pb-4">
        <a href="#teachers" className="inline-flex min-h-11 items-center font-bold text-pen underline">For teachers: the five ideas on one page</a>
      </footer>
    </main>
  )
}

function Trainer() {
  const [saved] = useState(loadProgress)
  const [index, setIndex] = useState(saved.open)
  const snippet = snippets[index]
  const [retests, setRetests] = useRetests()
  const [named, addNamed] = useNamed(retests)
  const retest = retestSnippet(snippets, retests, index)
  const waiting = beliefs.filter((b) => retests.some((r) => r.belief === b.id)).length

  // Kept across snippets and reloads, so a wrong tap or a refresh loses nothing.
  const progress = useRef(saved.traces)
  // Ticks stay once earned, even while a snippet is being traced again.
  const [done, setDone] = useState(() => {
    const before = read(finishedKey)
    return snippets.filter((s) => (Array.isArray(before) && before.includes(s.id)) || saved.traces[s.id]?.session.index === s.steps.length).map((s) => s.id)
  })
  useEffect(() => write(finishedKey, done), [done])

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
    <main className="group mx-auto max-w-5xl px-4 pt-3 xl:max-w-7xl">
      <header className="flex flex-wrap items-center gap-x-8 gap-y-2 border-b-2 border-ink pb-3">
        <h1 className="text-xl font-bold">Trace trainer</h1>
        <div className="grow basis-72">
          <SnippetNav snippets={snippets} open={index} done={done} retest={retest} onOpen={(i) => (i === retest ? moveOn(i) : open(i))} />
        </div>
      </header>
      {/* On one line where there is room, so naming an idea does not push the page down. */}
      <div className="flex flex-wrap items-baseline gap-x-4 pt-3 pb-1">
        <h2 id="snippet" tabIndex={-1} className="text-2xl font-bold">{snippet.title}</h2>
        {waiting > 0 && (
          <p className="text-sm group-has-[[data-mark]]:hidden">
            To check again: {waiting} {waiting === 1 ? 'idea' : 'ideas'}{retest !== null && `, next on snippet ${retest + 1}`}.
          </p>
        )}
      </div>
      <Tracer
        key={snippet.id}
        snippet={snippet}
        nextLabel={retest === null ? 'Next snippet' : `Retest: snippet ${retest + 1}`}
        onNext={() => moveOn(retest ?? (index + 1) % snippets.length)}
        saved={progress.current[snippet.id]}
        onSave={(p) => {
          progress.current[snippet.id] = p
          if (p.session.index === snippet.steps.length) setDone((old) => (old.includes(snippet.id) ? old : [...old, snippet.id]))
          write(progressKey, { open: snippet.id, traces: progress.current })
        }}
        example={index === 0 ? 'while-runs-first' : undefined}
        onPassed={(at) => {
          const left = passStep(retests, snippet, at)
          setRetests(left)
          return beliefs.filter((b) => retests.some((r) => r.belief === b.id) && !left.some((r) => r.belief === b.id)).map((b) => b.name)
        }}
        onMissed={(belief) => setRetests((q) => failRetest(q, belief, snippet.id))}
        summary={named.length ? summary(beliefs, named, retests, done.length, snippets.length) : null}
        onConfirm={(belief) => {
          addNamed(belief)
          setRetests((q) => addRetest(q, belief, snippet.id))
        }}
      />
      <footer className="border-t border-rule pt-2 pb-[80vh] text-sm md:pb-4">
        <a href="#teachers" className="inline-flex min-h-11 items-center font-bold text-pen underline">For teachers: the five ideas on one page</a>
      </footer>
    </main>
  )
}
