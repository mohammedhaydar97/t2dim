import { useSyncExternalStore } from 'react'
import { EMPTY_PROFILE, ProfileSchema, type Profile } from './schema'

// Saved in the browser for now. To keep it on the account, replace load() and
// persist() below with calls to the backend; nothing else needs to change.
const KEY = 'jobhunting:profile:v1'

let state: Profile | null = null
const listeners = new Set<() => void>()

function load(): Profile {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const p = ProfileSchema.safeParse(JSON.parse(raw))
      if (p.success) return p.data
    }
  } catch { /* unreadable: start empty */ }
  return EMPTY_PROFILE
}
const persist = (p: Profile) => { try { localStorage.setItem(KEY, JSON.stringify(p)) } catch { /* storage full */ } }
const emit = () => listeners.forEach((l) => l())

function subscribe(l: () => void) {
  listeners.add(l)
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { state = load(); emit() } }
  window.addEventListener('storage', onStorage)
  return () => { listeners.delete(l); window.removeEventListener('storage', onStorage) }
}
const getSnapshot = () => (state ??= load())

/** The saved profile. null on the server and while hydrating. */
export const useProfile = () => useSyncExternalStore(subscribe, getSnapshot, () => null)

/** A one-off read for non-React code (browser only). */
export const readProfile = (): Profile => getSnapshot()

export const saveProfile = (patch: Partial<Profile>) => {
  state = { ...getSnapshot(), ...patch }
  persist(state)
  emit()
}
