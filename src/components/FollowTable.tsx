import { useEffect, useRef, useState, type ReactNode } from 'react'

/** On a laptop, keeps a long table inside the window and follows its newest row. On a phone the page scrolls as usual. */
export function FollowTable({ label, rows, children }: { label: string; rows: number; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const [scrolls, setScrolls] = useState(false)
  useEffect(() => {
    const el = box.current!
    el.scrollTop = el.scrollHeight
    setScrolls(el.scrollHeight > el.clientHeight + 1)
  }, [rows])
  // It can be scrolled from the keyboard, but is only a Tab stop when there is something to scroll.
  return (
    <div ref={box} role="region" aria-label={label} tabIndex={scrolls ? 0 : undefined} className="xl:max-h-[calc(100vh-8.5rem)] xl:overflow-y-auto">
      {children}
    </div>
  )
}
