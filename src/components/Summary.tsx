import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon.tsx'

/** Shows exactly what would be shared before anything is copied. Nothing is sent. */
export function Summary({ text }: { text: string }) {
  const [state, setState] = useState<'closed' | 'open' | 'copied' | 'failed'>('closed')
  // The button that opened it is gone, so move focus to what it opened.
  const shown = useRef<HTMLParagraphElement>(null)
  useEffect(() => shown.current?.focus(), [state === 'closed'])
  if (state === 'closed')
    return (
      <button type="button" className="mt-2 min-h-11 w-full rounded font-bold text-pen underline hover:bg-shade" onClick={() => setState('open')}>
        Show a summary for my teacher
      </button>
    )
  return (
    <div className="mt-3">
      <p ref={shown} id="summary" tabIndex={-1} className="rounded bg-shade p-3 text-sm whitespace-pre-wrap select-all">{text}</p>
      <button
        type="button"
        className="mt-2 min-h-11 w-full rounded border-2 border-pen px-3 font-bold text-pen hover:bg-shade"
        onClick={() => Promise.resolve(navigator.clipboard?.writeText(text) ?? Promise.reject()).then(() => setState('copied'), () => setState('failed'))}
      >
        Copy summary
      </button>
      <p role="status" className="pt-1 text-sm">
        {state === 'copied' && <><Icon name="tick" className="text-pass" /> Copied. Paste it wherever you like. The app sends nothing.</>}
        {state === 'failed' && 'This browser would not copy it. Press and hold the text above to copy it yourself.'}
      </p>
    </div>
  )
}
