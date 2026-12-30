import { toast } from 'sonner'
import { saveTracker } from '../actions'
import { trackerChanges } from '../model/changes'
import type { TrackerState } from '../schema'

/** What Neon holds, as far as this tab knows. */
let saved: TrackerState | null = null
let latest: TrackerState | null = null
let running = false

export function markSaved(state: TrackerState | null) {
  saved = state
  latest = null
}

const warn = (e: BeforeUnloadEvent) => e.preventDefault()

/** Saves one at a time, in order. Edits made while a save is running go out together in the next one. */
export async function sync(state: TrackerState) {
  latest = state
  if (running) return
  running = true
  // Leaving the page now would lose the last edit: the browser asks first.
  window.addEventListener('beforeunload', warn)
  while (latest) {
    const next: TrackerState = latest
    latest = null
    const changes = trackerChanges(saved, next)
    if (!changes) continue
    const ok = await saveTracker(changes).then((r) => r.ok, () => false)
    // After a failure the same changes are sent again with the next edit.
    if (ok) saved = next
    else toast.error('Your last change to the applications was not saved.')
  }
  running = false
  window.removeEventListener('beforeunload', warn)
}
