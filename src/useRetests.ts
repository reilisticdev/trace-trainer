import { useEffect, useState } from 'react'
import type { Retest } from './engine/queue.ts'
import { read, write } from './storage.ts'

const key = 'trace-trainer.retests'

function load(): Retest[] {
  const saved = read(key)
  if (!Array.isArray(saved)) return []
  return saved.filter((r): r is Retest => typeof r?.belief === 'string' && typeof r?.from === 'string')
}

/** The retest queue. */
export function useRetests() {
  const [queue, setQueue] = useState(load)
  useEffect(() => write(key, queue), [queue])
  return [queue, setQueue] as const
}
