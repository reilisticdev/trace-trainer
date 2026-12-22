import { Icon } from './Icon.tsx'
import type { Entry, Snippet } from '../engine/types.ts'

interface Props {
  snippet: Snippet
  title: string
  rows: Entry[]
  wrong?: Entry
}

/** Scrolls the wrong row into view. On a phone it sits just above the answer panel, whatever its height. */
export function reveal(row: Element | null) {
  const panel = document.querySelector('[data-panel]')
  // Behind the page for teachers nothing has a size, so there is nothing to scroll.
  if (!row || !panel?.getClientRects().length) return
  if (getComputedStyle(panel).position !== 'fixed') return row.scrollIntoView({ block: 'nearest' })
  window.scrollBy(0, row.getBoundingClientRect().bottom + 12 - panel.getBoundingClientRect().top)
}

export function TraceTable({ snippet, title, rows, wrong }: Props) {
  const all = [...rows.map((entry) => ({ entry, bad: false })), ...(wrong ? [{ entry: wrong, bad: true }] : [])]
  return (
    <table className="w-full table-fixed border-collapse text-center text-sm tabular-nums xl:text-base">
      <caption className="pb-1 text-left text-lg font-bold">{title}</caption>
      <thead className="xl:sticky xl:top-0">
        <tr>
          {['Line', ...snippet.columns.map((c) => c.label)].map((label) => (
            <th key={label} scope="col" className="border border-rule bg-shade px-0.5 py-1 align-bottom text-xs break-words xl:text-sm">{label.replace(' ?', '\u00a0?')}</th>
          ))}
        </tr>
      </thead>
      <tbody className="text-pen">
        {all.map(({ entry, bad }, i) => (
          <tr key={i} data-wrong={bad || undefined} ref={bad ? reveal : undefined} className={`new-row ${bad ? 'text-marker' : i === rows.length - 1 && !wrong ? 'bg-highlight' : ''}`}>
            <td className="border border-rule py-1">
              {bad && (
                <>
                  <Icon name="cross" className="mr-1" />
                  <span className="sr-only">Wrong: </span>
                </>
              )}
              {entry.next === 'end' ? 'End' : entry.next}
            </td>
            {snippet.columns.map((c) => {
              const filled = entry.next !== 'end' && snippet.lineColumn[entry.next] === c.id
              return (
                <td key={c.id} className="border border-rule py-1 break-words">
                  {filled && <span className={`[overflow-wrap:anywhere] ${bad ? 'circled inline-block max-w-full min-w-7 rounded-[50%] border-2 border-marker px-1' : ''}`}>{entry.value}</span>}
                </td>
              )
            })}
          </tr>
        ))}
        {all.length === 0 && (
          <tr>
            <td colSpan={snippet.columns.length + 1} className="border border-rule py-2 text-ink">Your first row will appear here.</td>
          </tr>
        )}
      </tbody>
    </table>
  )
}
