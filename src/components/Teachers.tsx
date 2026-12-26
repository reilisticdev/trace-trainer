import { useEffect, useRef } from 'react'
import { firstShows } from '../engine/session.ts'
import type { Belief, Entry, Snippet } from '../engine/types.ts'

/** The clearest wrong answer for an idea: the first step in the app where only that idea gives it. */
function telltale(snippets: Snippet[], belief: string) {
  const { snippet, index } = firstShows(snippets, belief)
  const step = snippet.steps[index]
  const say = (e: Entry) => {
    if (e.next === 'end') return 'the program ends'
    const column = snippet.columns.find((c) => c.id === snippet.lineColumn[e.next])!
    return `line ${e.next}, ${column.id === 'out' ? 'output' : column.label.replace(' ?', '')} ${e.value}`
  }
  return { title: snippet.title, wrong: say(step.predictions[belief]), right: say(step.answer) }
}

/** One printable page, made from the same data as the app, for use with or without devices. */
export function Teachers({ snippets, beliefs }: { snippets: Snippet[]; beliefs: Belief[] }) {
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    window.scrollTo(0, 0)
    title.current?.focus()
  }, [])
  return (
    <main className="mx-auto max-w-5xl px-4 py-4 print:max-w-none print:p-px print:text-[9.5pt] print:leading-snug">
      <div className="flex flex-wrap justify-between gap-3 border-b-2 border-ink pb-3 print:hidden">
        <a href="#" className="flex min-h-11 items-center font-bold text-pen underline">Back to the app</a>
        <button type="button" className="min-h-11 rounded bg-pen px-5 font-bold text-white hover:bg-ink" onClick={() => window.print()}>Print this page</button>
      </div>
      <h1 ref={title} tabIndex={-1} className="pt-4 text-2xl font-bold text-balance print:pt-0 print:text-[15pt]">Five wrong ideas about tracing Delphi, and a question for each</h1>
      <p className="max-w-prose pt-1 print:max-w-none">
        Keep this page to yourself. Write a question and its answers on the board. Learners hold up one, two or three fingers. Then ask: “Why might someone choose that?”
      </p>
      <ol className="grid gap-4 pt-4 md:grid-cols-2 print:grid-cols-2 print:gap-2 print:pt-2">
        {beliefs.map(({ id, name, explanation, probe }) => {
          const sign = telltale(snippets, id)
          return (
            <li key={id} className="break-inside-avoid rounded border border-rule p-4 print:p-2">
              <h2 className="text-lg leading-snug font-bold print:text-[11pt]">“{name[0].toUpperCase() + name.slice(1)}”</h2>
              <pre className="my-2 bg-shade p-2 font-mono text-sm whitespace-pre-wrap print:my-1 print:p-1 print:text-[8.5pt]" translate="no">{probe.code.join('\n')}</pre>
              <p className="font-bold">{probe.question}</p>
              <ol className="flex flex-wrap gap-x-5">
                {probe.options.map((option, i) => (
                  <li key={option}>{i + 1}. <strong>{option}</strong></li>
                ))}
              </ol>
              <p className="mt-2 border-t border-rule pt-2 print:mt-1 print:pt-1"><strong>Right: {probe.correct + 1}. This idea: {probe.believer + 1}.</strong> {explanation}</p>
              <p className="pt-1 text-sm print:text-[8.5pt]"><strong>In the app, “{sign.title}”:</strong> says {sign.wrong}. Right: {sign.right}.</p>
              <a href={`#idea-${id}`} className="inline-flex min-h-11 items-center font-bold text-pen underline print:hidden">Watch this idea run beside Delphi</a>
            </li>
          )
        })}
        <li className="break-inside-avoid rounded border-2 border-ink p-4 print:p-2">
          <h2 className="text-lg font-bold print:text-[11pt]">Before you use this</h2>
          <ul className="list-disc space-y-1 pt-1 pl-5">
            <li>One answer is a reason to talk, not a diagnosis.</li>
            <li>These ideas are what the app looks for. How common they are among Grade 12 learners has not been measured.</li>
            <li>The app asks these same questions, so a learner who sees them here first may already know the answer.</li>
            <li>A learner can copy a short summary when a trace is complete. The app never sends anything.</li>
          </ul>
        </li>
      </ol>
      <p className="hidden pt-2 print:block">Trace trainer: trace-trainer.vercel.app</p>
    </main>
  )
}
