import { useLayoutEffect, useRef } from 'react'
import { agrees, printedBy, type Lane, type SplitRow } from '../engine/split.ts'
import type { Snippet } from '../engine/types.ts'

interface Props {
  snippet: Snippet
  rows: SplitRow[]
  /** The first row where the runs differ. */
  at: number
  row: number
  /** Why the runs split. */
  why: string
  /** Whose idea it is: the student's own, or the learner's in the example. */
  owner: string
  /** The student was stopped after the row where the runs split, with a different answer. */
  later: boolean
  onRow: (row: number) => void
  onClose: () => void
}

/** One sentence on what is worth noticing in this row. */
function notice(snippet: Snippet, { rows, at, row, owner }: Pick<Props, 'rows' | 'at' | 'row' | 'owner'>) {
  const { idea, real } = rows[row]
  const start = row === at ? 'The runs split here. ' : ''
  if (row === rows.length - 1) return idea.state === 'loops' ? 'Delphi finishes. The idea never does.' : 'Both programs are over. Compare what they printed.'
  if (agrees(rows[row])) return row < at ? 'So far, both runs agree.' : 'This row is the same in both.'
  if (idea.entry && real.entry) {
    if (snippet.lineColumn[idea.line] === 'out') return `${start}Same line, but a different answer is printed.`
    return `${start}Same line, different value.`
  }
  if (idea.entry) return `${start}${owner} runs line ${idea.line}. Delphi skips it.`
  if (idea.state === 'loops') return `${owner} goes round for ever: nothing changes, so the condition stays True.`
  return idea.state === 'over' ? `${start}${owner} ends the program. Delphi still runs line ${real.line}.` : `${start}Delphi goes round again. ${owner} does not.`
}

/** Controls for stepping two runs of one program: as the wrong idea has it, and as Delphi has it. */
export function SplitRun({ snippet, rows, at, row, why, owner, later, onRow, onClose }: Props) {
  const last = rows.length - 1
  const main = useRef<HTMLButtonElement>(null)
  const spots = useRef<Record<string, { x: number; y: number }>>({})
  useLayoutEffect(() => {
    const marks = [...document.querySelectorAll<HTMLElement>('[data-mark]')]
    const panel = document.querySelector('[data-panel]')
    if (!panel || !marks.length) return
    // With large text the panel may be scrolled down to its buttons. Show the words when it opens and when the runs split.
    if (!spots.current.idea || row === at) panel.scrollTop = 0
    // On a phone, keep both markers in the code above the panel.
    const boxes = marks.map((m) => m.closest('li')!.getBoundingClientRect())
    const floor = getComputedStyle(panel).position === 'fixed' ? panel.getBoundingClientRect().top : innerHeight
    const top = Math.min(...boxes.map((b) => b.top))
    const bottom = Math.max(...boxes.map((b) => b.bottom))
    if (top < 8 || bottom > floor - 8) window.scrollBy(0, Math.min(top - 8, bottom - floor + 8))
    // Slide each marker from the line it was on.
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    for (const mark of marks) {
      for (const old of mark.getAnimations()) old.cancel()
      const box = mark.getBoundingClientRect()
      const now = { x: box.right + scrollX, y: box.top + scrollY }
      const was = spots.current[mark.dataset.mark!]
      if (was && !still && (was.x !== now.x || was.y !== now.y))
        mark.animate([{ transform: `translate(${was.x - now.x}px, ${was.y - now.y}px)` }, { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' })
      spots.current[mark.dataset.mark!] = now
    }
  }, [row])

  const describe = ({ entry, state, line }: Lane) => {
    if (state === 'over') return 'Program over'
    if (state === 'loops') return 'Goes round for ever'
    if (!entry) return `Next: line ${line}`
    const column = snippet.columns.find((c) => c.id === snippet.lineColumn[line])!
    if (column.id === 'out') return `Prints ${entry.value}`
    return column.kind === 'boolean' ? `${column.label.replace(' ?', '')} is ${entry.value}` : `${column.label} becomes ${entry.value}`
  }
  const printed = (side: 'idea' | 'real') => printedBy(snippet, rows.slice(0, row + 1).map((r) => r[side])).join(', ')
  const spoken = (now: Lane) => `${now.entry ? `line ${now.line}, ` : ''}${describe(now)}`
  const lane = (side: 'idea' | 'real', name: string, tone: string) => {
    const now = rows[row][side]
    return (
      <div className="flex flex-col overflow-hidden rounded border border-rule">
        <dt className={`px-2 py-1 text-center font-bold text-white ${tone}`}>{name}</dt>
        <dd className="min-h-14 grow px-2 pt-1 leading-6">
          {now.entry && <strong>Line {now.line}. </strong>}
          {describe(now)}
        </dd>
        {/* Left out until there is something to compare. */}
        {(printed('idea') || printed('real')) && <dd className="px-2 pb-1">Printed: <strong>{printed(side) || 'nothing'}</strong></dd>}
      </div>
    )
  }
  const button = 'min-h-11 rounded border-2 border-pen px-3 py-2 leading-tight font-bold text-pen enabled:hover:bg-shade disabled:border-rule disabled:text-control'
  return (
    // Quick taps count while stepping, but a double tap on the last step must not close the view.
    <div data-rapid={row < last || undefined}>
      <div role="status">
        <p id="verdict" className="font-bold">{notice(snippet, { rows, at, row, owner })}</p>
        {row === at && <p>{why}</p>}
        {row === at && later && <p>You were stopped on a later row. Used from the start, the idea already goes wrong here.</p>}
        <span className="sr-only">{owner}: {spoken(rows[row].idea)}. Delphi: {spoken(rows[row].real)}.</span>
      </div>
      <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-2 pt-2">
        {lane('idea', owner, 'bg-marker')}
        {lane('real', 'Delphi', 'bg-pen')}
      </dl>
      <div className="flex flex-wrap gap-2 pt-3">
        <button type="button" className={button} disabled={row === 0} onClick={() => {
          // The first and last rows take a button away, so move focus before it is lost.
          if (row === 1) main.current?.focus()
          onRow(row - 1)
        }}>Back</button>
        <button ref={main} type="button" className="min-h-11 grow rounded bg-pen px-3 py-2 leading-tight font-bold text-white hover:bg-ink" onClick={() => (row === last ? onClose() : onRow(row + 1))}>
          {row === last ? 'Finish watching' : 'Next step'}
        </button>
        {row < last && (
          <button type="button" className={button} onClick={() => {
            main.current?.focus()
            onRow(last)
          }}>To the end</button>
        )}
      </div>
    </div>
  )
}
