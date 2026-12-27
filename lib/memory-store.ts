import { useSyncExternalStore } from 'react'

/**
 * A small in-memory store. Nothing is saved: a refresh starts from `empty()` again.
 * Components only call `use`, `get` and `update`, so a database-backed store can replace this later.
 */
export function createMemoryStore<T>(empty: () => T) {
  let state: T | null = null
  const listeners = new Set<() => void>()
  const get = () => (state ??= empty())
  const subscribe = (l: () => void) => {
    listeners.add(l)
    return () => { listeners.delete(l) }
  }
  return {
    /** The current value. null on the server and while hydrating. */
    use: () => useSyncExternalStore(subscribe, get, () => null),
    /** A one-off read for non-React code (browser only). */
    get,
    update(fn: (current: T) => T) {
      state = fn(get())
      listeners.forEach((l) => l())
    },
  }
}
