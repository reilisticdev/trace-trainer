import { agrees, type Lane, type SplitRow } from '../engine/split.ts'

interface Props {
  /** The rows of both runs so far. */
  rows: SplitRow[]
  owner: string
}

const cells = ({ entry, state }: Lane) =>
  entry ? [entry.next, entry.value] : state === 'over' ? ['End', ''] : state === 'loops' ? ['…', 'for ever'] : ['', '']

/** Every row of both runs so far, side by side. Rows that differ are in red. */
export function RunTable({ rows, owner }: Props) {
  const cell = 'border border-rule px-0.5 py-1 [overflow-wrap:anywhere]'
  const middle = 'border-r-2 border-r-ink'
  return (
    <table className="w-full table-fixed border-collapse text-center text-sm tabular-nums xl:text-base">
      <caption className="pb-1 text-left text-lg font-bold">Both runs so far</caption>
      <thead className="text-sm xl:sticky xl:top-0">
        <tr>
          <th scope="colgroup" colSpan={2} className={`${cell} ${middle} bg-marker text-white`}>{owner}</th>
          <th scope="colgroup" colSpan={2} className={`${cell} bg-pen text-white`}>Delphi</th>
        </tr>
        <tr>
          {['Line', 'Value', 'Line', 'Value'].map((label, i) => (
            <th key={i} scope="col" className={`${cell} bg-shade ${i === 1 ? middle : ''}`}>{label}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => {
          const [a, b] = cells(row.idea)
          const [c, d] = cells(row.real)
          const tone = agrees(row) ? '' : 'font-bold text-marker'
          return (
            <tr key={i} className={`new-row ${i === rows.length - 1 ? 'bg-highlight' : ''}`}>
              <td className={`${cell} ${tone}`}>{a}</td>
              <td className={`${cell} ${middle} ${tone}`}>{b}</td>
              <td className={`${cell} text-pen`}>{c}</td>
              <td className={`${cell} text-pen`}>{d}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
