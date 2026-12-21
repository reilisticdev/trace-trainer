import { useState } from 'react'
import { Tracer } from './components/Tracer.tsx'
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

  function open(i: number) {
    setIndex(i)
    window.scrollTo(0, 0)
  }

  return (
    <main className="mx-auto max-w-5xl px-4 pt-4">
      <header className="pb-3">
        <h1 className="text-2xl font-bold">Trace trainer</h1>
        <p className="max-w-prose">Tap the line that runs next, then type what it changes. Give the same wrong answer twice to find out why.</p>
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
        <p className="pb-2 text-sm">To check again: {waiting.map((b) => b.name.toLowerCase()).join('; ')}.</p>
      )}
      <Tracer
        key={snippet.id}
        snippet={snippet}
        nextLabel={retest === null ? 'Next snippet' : `Retest: ${snippets[retest].title.toLowerCase()}`}
        onNext={() => open(retest ?? (index + 1) % snippets.length)}
        onPassed={(step) => setRetests((q) => passStep(q, step, snippet.id))}
        onConfirm={(belief) => setRetests((q) => addRetest(q, belief, snippet.id))}
      />
    </main>
  )
}
