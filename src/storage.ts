/** Small saved values, kept on this device only. Storage can be blocked or damaged, so both fail quietly. */
export function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

export function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Nothing is saved. The app still works until the page closes.
  }
}
