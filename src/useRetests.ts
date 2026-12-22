import { useEffect, useState } from 'react'
import type { Retest } from './engine/queue.ts'
import { read, write } from './storage.ts'

const key = 'trace-trainer.retests'

function load(): Retest[] {
  const saved = read(key)
  if (!Array.isArray(saved)) return []
  return saved.filter((r): r is Retest => typeof r?.belief === 'string' && typeof r?.from === 'string')
}

const namedKey = 'trace-trainer.named'

/** Every idea the short question has confirmed on this device, passed since or not. */
export function useNamed(queue: Retest[]) {
  const [named, setNamed] = useState<string[]>(() => {
    const saved = read(namedKey)
    // Earlier versions kept only the queue.
    return [...new Set([...(Array.isArray(saved) ? saved.filter((id) => typeof id === 'string') : []), ...queue.map((r) => r.belief)])]
  })
  useEffect(() => write(namedKey, named), [named])
  return [named, (id: string) => setNamed((old) => (old.includes(id) ? old : [...old, id]))] as const
}

/** The retest queue. */
export function useRetests() {
  const [queue, setQueue] = useState(load)
  useEffect(() => write(key, queue), [queue])
  return [queue, setQueue] as const
}
