const paths = {
  tick: 'M4 10.5 8.2 14.7 16 5.8',
  cross: 'M5 5 15 15M15 5 5 15',
  again: 'M15.5 7.5A6 6 0 1 0 16 10.5M15.8 3.8V7.8H11.8',
  tip: 'M7.5 14h5M8.3 17h3.4M10 2.8a5 5 0 0 0-2.9 9.1c.4.3.6.7.6 1.1h4.6c0-.4.2-.8.6-1.1A5 5 0 0 0 10 2.8Z',
}

/** Drawn rather than typed, so every phone shows the same shape, centred on the text. The words beside it carry the meaning. */
export function Icon({ name, className = '' }: { name: keyof typeof paths; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={`inline-block size-[1.15em] shrink-0 align-[-0.2em] ${className}`} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}
