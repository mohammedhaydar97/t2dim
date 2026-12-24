import { useSyncExternalStore } from 'react'
import { z } from 'zod'

// Folders only organise the Resumes page, so they are kept in the browser for now.
// To sync them with the backend, replace load() and persist() and nothing else.
const KEY = 'jobhunting:resume-folders:v1'
const PENDING_KEY = 'jobhunting:resume-folders:pending'

const StateSchema = z.object({
  folders: z.array(z.object({ id: z.string(), name: z.string().min(1).max(40) })).default([]),
  /** resume id -> folder id. A resume that is not listed is "Unfiled". */
  assignments: z.record(z.string(), z.string()).default({}),
  /** resume id -> tags. */
  tags: z.record(z.string(), z.array(z.string())).default({}),
})
export type FolderState = z.infer<typeof StateSchema>
export type Folder = FolderState['folders'][number]

let state: FolderState | null = null
const listeners = new Set<() => void>()

function load(): FolderState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const p = StateSchema.safeParse(JSON.parse(raw))
      if (p.success) return p.data
    }
  } catch { /* unreadable: start empty */ }
  return { folders: [], assignments: {}, tags: {} }
}
const persist = (s: FolderState) => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* storage full */ } }
const emit = () => listeners.forEach((l) => l())

function subscribe(l: () => void) {
  listeners.add(l)
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { state = load(); emit() } }
  window.addEventListener('storage', onStorage)
  return () => { listeners.delete(l); window.removeEventListener('storage', onStorage) }
}
const getSnapshot = () => (state ??= load())
/** null on the server and while hydrating. */
const getServerSnapshot = () => null

const update = (fn: (s: FolderState) => FolderState) => {
  state = fn(getSnapshot())
  persist(state)
  emit()
}

export const useFolders = () => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)

export const folderActions = {
  add: (name: string): string => {
    const id = uid()
    update((s) => ({ ...s, folders: [...s.folders, { id, name: name.trim() }] }))
    return id
  },
  rename: (id: string, name: string) =>
    update((s) => ({ ...s, folders: s.folders.map((f) => (f.id === id ? { ...f, name: name.trim() } : f)) })),
  /** Resumes in a removed folder go back to Unfiled. They are never deleted. */
  remove: (id: string) =>
    update((s) => ({
      ...s,
      folders: s.folders.filter((f) => f.id !== id),
      assignments: Object.fromEntries(Object.entries(s.assignments).filter(([, fid]) => fid !== id)),
    })),
  /** An empty folder id means Unfiled. */
  assign: (resumeId: string, folderId: string) =>
    update((s) => {
      const assignments = { ...s.assignments }
      if (folderId && s.folders.some((f) => f.id === folderId)) assignments[resumeId] = folderId
      else delete assignments[resumeId]
      return { ...s, assignments }
    }),
}

/** Tags are free words on a resume, for example "Design" or "2026". */
export const tagActions = {
  set: (resumeId: string, tags: string[]) =>
    update((s) => {
      const next = { ...s.tags }
      const clean = [...new Set(tags.map((t) => t.trim().slice(0, 24)).filter(Boolean))]
      if (clean.length) next[resumeId] = clean
      else delete next[resumeId]
      return { ...s, tags: next }
    }),
}

/** A resume got a new id (saved to the server): keep its folder and tags. */
export const rekeyResume = (from: string, to: string) =>
  update((s) => {
    const assignments = { ...s.assignments }
    const tags = { ...s.tags }
    if (assignments[from]) { assignments[to] = assignments[from]; delete assignments[from] }
    if (tags[from]) { tags[to] = tags[from]; delete tags[from] }
    return { ...s, assignments, tags }
  })

/** "New resume" inside a folder: remembered until the new CV gets its first saved id. */
export const pendingFolder = {
  set: (folderId: string) => { try { sessionStorage.setItem(PENDING_KEY, folderId) } catch { /* ignore */ } },
  clear: () => { try { sessionStorage.removeItem(PENDING_KEY) } catch { /* ignore */ } },
  /** Files a freshly saved resume into the folder it was created from, if any. */
  apply: (resumeId: string) => {
    try {
      const fid = sessionStorage.getItem(PENDING_KEY)
      if (fid) { folderActions.assign(resumeId, fid); sessionStorage.removeItem(PENDING_KEY) }
    } catch { /* ignore */ }
  },
}
