import { useEffect, useState } from 'react'
import type { Retest } from './engine/queue.ts'

const key = 'trace-trainer.retests'

function load(): Retest[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    if (!Array.isArray(saved)) return []
    return saved.filter((r): r is Retest => typeof r?.belief === 'string' && typeof r?.from === 'string')
  } catch {
    return []
  }
}

/** The retest queue, kept on this device only. */
export function useRetests() {
  const [queue, setQueue] = useState(load)
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(queue))
    } catch {
      // Storage can be blocked. The queue then lasts until the page closes.
    }
  }, [queue])
  return [queue, setQueue] as const
}
