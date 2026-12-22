import { Icon } from './Icon.tsx'
import type { Snippet } from '../engine/types.ts'

interface Props {
  snippets: Snippet[]
  open: number
  done: string[]
  /** The snippet that would retest an earlier idea. */
  retest: number | null
  onOpen: (index: number) => void
}

/** One numbered button for each snippet, showing which are finished and which has a retest waiting. */
export function SnippetNav({ snippets, open, done, retest, onOpen }: Props) {
  return (
    <nav aria-label="Snippets">
      <ol className="grid max-w-md grid-cols-6 gap-1.5 xl:max-w-none">
        {snippets.map((s, i) => {
          const state = i === retest ? 'retest' : done.includes(s.id) ? 'done' : ''
          return (
            <li key={s.id}>
              <button
                type="button"
                data-snippet={i}
                aria-current={i === open ? 'true' : undefined}
                className={`flex min-h-11 w-full items-center justify-center gap-1 rounded border-2 font-bold hover:border-pen aria-[current]:border-ink aria-[current]:bg-ink aria-[current]:text-white ${state === 'done' ? 'border-pass bg-pass-shade text-pass' : state === 'retest' ? 'border-pen bg-shade text-pen' : 'border-control'}`}
                onClick={() => onOpen(i)}
              >
                <span className="sr-only">Snippet </span>
                {i + 1}
                <span className="sr-only xl:not-sr-only xl:leading-tight">{s.title}</span>
                {state && <span className="sr-only">{state === 'done' ? 'finished' : 'retest waiting'}</span>}
                {state && <Icon name={state === 'done' ? 'tick' : 'again'} />}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
