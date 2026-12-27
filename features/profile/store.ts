import { createMemoryStore } from '@/lib/memory-store'
import { saveProfile as saveProfileAction } from './actions'
import { emptyProfile, type Profile } from './schema'

// The profile is loaded from Neon by <ProfileHydrator> and kept here, so every screen reads it at once.
// Edits show straight away and are saved to Neon a moment after editing stops.

const store = createMemoryStore<Profile>(emptyProfile)
let owner: string | null = null

/** The profile. null on the server and while hydrating. */
export const useProfile = store.use

/** A one-off read for non-React code (browser only). */
export const readProfile = store.get

/**
 * Puts the saved profile in place the first time it is seen for this user. Later visits keep what is in memory:
 * it is the same data plus any edit still waiting to be saved.
 */
export function seedProfile(userId: string, profile: Profile) {
  if (owner === userId) return
  owner = userId
  store.update(() => profile)
}

let timer: ReturnType<typeof setTimeout> | null = null

/** Replaces the profile (the studio sends the whole document) and saves it shortly after. */
export function setProfile(doc: Profile) {
  store.update(() => doc)
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => { timer = null; void saveProfileAction(store.get()).catch(() => undefined) }, 800)
}
