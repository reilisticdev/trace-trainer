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
    <main className="mx-auto max-w-5xl px-4 pt-3">
      <h1 className="sr-only">Trace trainer</h1>
      <label htmlFor="snippet" className="sr-only">Snippet</label>
      <select
        id="snippet"
        name="snippet"
        value={index}
        onChange={(e) => open(Number(e.target.value))}
        className="mb-2 min-h-11 w-full rounded border-2 border-rule bg-page px-2 text-lg font-bold text-ink md:w-80"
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
