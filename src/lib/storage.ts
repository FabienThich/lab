/** Read a saved value from this device; anything missing or unreadable (private mode, old data) counts as nothing saved. */
export function load<T>(key: string | undefined): T | undefined {
  if (!key) return undefined
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : undefined
  } catch {
    return undefined
  }
}

/** Save a value on this device (never sent anywhere). */
export function save(key: string | undefined, value: unknown) {
  if (!key) return
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage full or blocked: the page still works, it just won't remember
  }
}
