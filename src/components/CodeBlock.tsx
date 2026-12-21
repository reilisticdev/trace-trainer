import type { Line, Snippet } from '../engine/types.ts'

interface Props {
  code: Snippet['code']
  current: Line | null
  chosen: Line | null
  onChoose?: (line: number) => void
}

export function CodeBlock({ code, current, chosen, onChoose }: Props) {
  return (
    <ol className="border-y border-rule py-1 font-mono text-[13px] leading-5" aria-label="Delphi code">
      {code.map(({ n, text }, i) => {
        const tone = n !== null && n === chosen ? 'bg-shade ring-2 ring-pen ring-inset' : n !== null && n === current ? 'bg-highlight' : ''
        const row = (
          <>
            <span className="w-6 shrink-0 text-right tabular-nums" aria-hidden="true">{n}</span>
            <span className="min-w-0 break-all" style={{ paddingLeft: `${text.length - text.trimStart().length}ch` }} translate="no">{text.trimStart()}</span>
          </>
        )
        return (
          <li key={i}>
            {n === null || !onChoose ? (
              <div className={`flex gap-2 px-1 ${n === null ? '' : 'min-h-7 items-center'} ${tone}`}>{row}</div>
            ) : (
              <button
                type="button"
                className={`flex min-h-7 w-full items-center gap-2 px-1 text-left hover:bg-shade ${tone}`}
                aria-pressed={n === chosen}
                aria-label={`Line ${n}: ${text.trim()}${n === current ? ' (ran last)' : ''}`}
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
