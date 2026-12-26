import { Fragment } from 'react'
import type { Line, Snippet } from '../engine/types.ts'

interface Props {
  code: Snippet['code']
  current: Line | null
  chosen: Line | null
  /** Where each of two runs is, by name, when they are being compared. */
  marks?: { name: string; at: Line; idea: boolean }[]
  onChoose?: (line: number) => void
}

// Delphi's editor shows these in bold.
const reserved = /\b(var|begin|end|for|to|do|while|if|then|else|div|mod)\b/i

export function CodeBlock({ code, current, chosen, marks = [], onChoose }: Props) {
  return (
    <ol className="margin-line border-y border-rule py-1 font-mono text-sm leading-6 xl:text-base" aria-label="Delphi code">
      {code.map(({ n, text }, i) => {
        const here = marks.filter(({ at }) => (at === 'end' ? i === code.length - 1 : at === n))
        const tone = n !== null && n === chosen ? 'bg-shade ring-2 ring-pen ring-inset' : n !== null && n === current ? 'bg-highlight shadow-[inset_4px_0_0_var(--color-ink)]' : here.length ? 'bg-shade' : ''
        const row = (
          <>
            {/* The spoken name is the visible text plus "Line" and "(ran last)". */}
            {n !== null && <span className="sr-only">Line </span>}
            <span className="w-6 shrink-0 text-right tabular-nums">{n}</span>
            {n !== null && <span className="sr-only">: </span>}
            {/* Narrow screens wrap after a dot or bracket, not in the middle of a name. */}
            <span className={`min-w-0 [overflow-wrap:anywhere] ${marks.length ? 'grow basis-24' : ''}`} style={{ paddingLeft: `min(${(text.length - text.trimStart().length) * 0.75 + 2}ch, ${marks.length ? 18 : 28}vw)`, textIndent: '-2ch' }} translate="no">
              {text.trimStart().split(/(?<=[.(])/).map((part, j) => (
                <Fragment key={j}>
                  {part.split(reserved).map((word, k) => (k % 2 ? <strong key={k}>{word}</strong> : word))}
                  <wbr />
                </Fragment>
              ))}
            </span>
            {n !== null && n === current && <span className="sr-only"> (ran last)</span>}
            {/* The same space on every line that can have one, so the code does not move as the markers do. */}
            {marks.length > 0 && (n !== null || i === code.length - 1) && (
              <span className="flex w-[min(3.875rem,22vw)] shrink-0 flex-col gap-0.5 self-center py-0.5 font-sans text-xs leading-4 font-bold text-white">
                {here.map(({ name, idea }) => (
                  <span key={name} data-mark={idea ? 'idea' : 'delphi'} className={`rounded-sm px-0.5 text-center [overflow-wrap:anywhere] ${idea ? 'bg-marker' : 'bg-pen'}`}>{name}</span>
                ))}
              </span>
            )}
          </>
        )
        return (
          <li key={i}>
            {n === null || !onChoose ? (
              <div className={`flex gap-x-2 px-1 ${marks.length ? 'flex-wrap justify-end' : ''} ${n === null ? '' : `items-center ${marks.length ? 'min-h-7' : 'min-h-9'}`} ${tone}`}>{row}</div>
            ) : (
              <button
                type="button"
                data-line={n}
                data-current={n === current || undefined}
                className={`flex min-h-9 w-full items-center gap-2 px-1 text-left hover:bg-shade ${tone}`}
                aria-pressed={n === chosen}
                onClick={() => onChoose(n)}
              >
                {row}
              </button>
            )}
          </li>
        )
      })}
    </ol>
  )
}
