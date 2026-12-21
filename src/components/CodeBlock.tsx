import { Fragment } from 'react'
import type { Line, Snippet } from '../engine/types.ts'

interface Props {
  code: Snippet['code']
  current: Line | null
  chosen: Line | null
  onChoose?: (line: number) => void
}

export function CodeBlock({ code, current, chosen, onChoose }: Props) {
  return (
    <ol className="border-y border-rule py-1 font-mono text-sm leading-6" aria-label="Delphi code">
      {code.map(({ n, text }, i) => {
        const tone = n !== null && n === chosen ? 'bg-shade ring-2 ring-pen ring-inset' : n !== null && n === current ? 'bg-highlight' : ''
        const row = (
          <>
            {/* The spoken name is the visible text plus "Line" and "(ran last)". */}
            {n !== null && <span className="sr-only">Line </span>}
            <span className="w-6 shrink-0 text-right tabular-nums">{n}</span>
            {n !== null && <span className="sr-only">: </span>}
            {/* Narrow screens wrap after a dot or bracket, not in the middle of a name. */}
            <span className="min-w-0 [overflow-wrap:anywhere]" style={{ paddingLeft: `${(text.length - text.trimStart().length) * 0.75 + 2}ch`, textIndent: '-2ch' }} translate="no">
              {text.trimStart().split(/(?<=[.(])/).map((part, j) => (
                <Fragment key={j}>{part}<wbr /></Fragment>
              ))}
            </span>
            {n !== null && n === current && <span className="sr-only"> (ran last)</span>}
          </>
        )
        return (
          <li key={i}>
            {n === null || !onChoose ? (
              <div className={`flex gap-2 px-1 ${n === null ? '' : 'min-h-9 items-center'} ${tone}`}>{row}</div>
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
