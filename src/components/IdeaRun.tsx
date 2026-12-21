import type { Snippet } from '../engine/types.ts'

interface Props {
  snippet: Snippet
  belief: string
  title: string
}

/** The whole program's output if the belief were true, beside what it really prints. */
export function IdeaRun({ snippet, belief, title }: Props) {
  const { shown, ends } = snippet.wouldPrint[belief]
  const idea = ends ? shown : [...shown, 'never finishes']
  const rows = Array.from({ length: Math.max(idea.length, snippet.prints.length) }, (_, i) => [idea[i], snippet.prints[i]])
  return (
    <table className="w-full table-fixed border-collapse text-center text-sm">
      <caption className="pb-1 text-left text-base font-bold">{title}</caption>
      <thead>
        <tr className="bg-shade">
          <th scope="col" className="border border-rule px-1 py-1">It would print</th>
          <th scope="col" className="border border-rule px-1 py-1">It really prints</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([would, really], i) => (
          <tr key={i}>
            <td className={`border border-rule px-1 py-0.5 ${would === really ? '' : 'font-bold text-marker'}`}>{would ?? 'nothing'}</td>
            <td className="border border-rule px-1 py-0.5 text-pen">{really ?? 'nothing'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
