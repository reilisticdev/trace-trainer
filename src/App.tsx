import { useState } from 'react'
import { Tracer } from './components/Tracer.tsx'
import snippetsJson from './data/snippets.json'
import type { Snippet } from './engine/types.ts'

const snippets = snippetsJson as unknown as Snippet[]

export function App() {
  const [index, setIndex] = useState(0)
  const snippet = snippets[index]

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
      <Tracer key={snippet.id} snippet={snippet} onNext={() => open((index + 1) % snippets.length)} />
    </main>
  )
}
