import { useRef, useState } from 'react'
import { Tracer, type Progress } from './components/Tracer.tsx'
import snippetsJson from './data/snippets.json'
import beliefsJson from './data/beliefs.json'
import { addRetest, passStep, retestSnippet } from './engine/queue.ts'
import type { Snippet } from './engine/types.ts'
import { useRetests } from './useRetests.ts'

const snippets = snippetsJson as unknown as Snippet[]

export function App() {
  const [index, setIndex] = useState(0)
  const snippet = snippets[index]
  const [retests, setRetests] = useRetests()
  const retest = retestSnippet(snippets, retests, index)
  const waiting = beliefsJson.filter((b) => retests.some((r) => r.belief === b.id))

  // Progress is kept for the visit, so changing snippet by mistake loses nothing.
  const progress = useRef<Record<string, Progress>>({})

  function open(i: number) {
    setIndex(i)
    window.scrollTo(0, 0)
  }

  function moveOn(i: number) {
    delete progress.current[snippets[i].id]
    open(i)
    document.getElementById('snippet')?.focus()
  }

  return (
    <main className="mx-auto max-w-5xl px-4 pt-4">
      <header className="pb-3">
        <h1 className="text-2xl font-bold">Trace trainer</h1>
        <p className="max-w-prose">Tap the code line that runs next, then answer what it changes. Stuck on a step? The app tries to work out why.</p>
      </header>
      <label htmlFor="snippet" className="sr-only">Snippet</label>
      <select
        id="snippet"
        name="snippet"
        value={index}
        onChange={(e) => open(Number(e.target.value))}
        className="mb-2 min-h-11 w-full rounded border-2 border-control bg-page px-2 text-lg font-bold text-ink md:w-80"
      >
        {snippets.map((s, i) => (
          <option key={s.id} value={i}>{i + 1}. {s.title}</option>
        ))}
      </select>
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
        onSave={(p) => (progress.current[snippet.id] = p)}
        onPassed={(step) => setRetests((q) => passStep(q, step, snippet.id))}
        onConfirm={(belief) => setRetests((q) => addRetest(q, belief, snippet.id))}
      />
    </main>
  )
}
