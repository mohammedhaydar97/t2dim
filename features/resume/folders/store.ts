import { createMemoryStore } from '@/lib/memory-store'
import { createFolder, deleteFolder, moveResume, renameFolder, setResumeTags } from './actions'

// The Resumes page keeps a copy of the folders in memory so changes show at once.
// Every change is also saved to Neon; the page loads the saved copy with `hydrateFolders`.

export type FolderState = {
  folders: { id: string; name: string }[]
  /** resume id -> folder id. A resume that is not listed is "Unfiled". */
  assignments: Record<string, string>
  /** resume id -> tags. */
  tags: Record<string, string[]>
}
export type Folder = FolderState['folders'][number]

const store = createMemoryStore<FolderState>(() => ({ folders: [], assignments: {}, tags: {} }))
const update = store.update

export const useFolders = store.use
export const hydrateFolders = (state: FolderState) => update(() => state)

const uid = () => crypto.randomUUID()

/** Runs a save in the background. The screen already shows the change. */
const save = (run: Promise<unknown>) => { void run.catch(() => undefined) }

export const folderActions = {
  add: (name: string): string => {
    const id = uid()
    update((s) => ({ ...s, folders: [...s.folders, { id, name: name.trim() }] }))
    save(createFolder(id, name))
    return id
  },
  rename: (id: string, name: string) => {
    update((s) => ({ ...s, folders: s.folders.map((f) => (f.id === id ? { ...f, name: name.trim() } : f)) }))
    save(renameFolder(id, name))
  },
  /** Resumes in a removed folder go back to Unfiled. They are never deleted. */
  remove: (id: string) => {
    update((s) => ({
      ...s,
      folders: s.folders.filter((f) => f.id !== id),
      assignments: Object.fromEntries(Object.entries(s.assignments).filter(([, fid]) => fid !== id)),
    }))
    save(deleteFolder(id))
  },
  /** An empty folder id means Unfiled. */
  assign: (resumeId: string, folderId: string) => {
    update((s) => {
      const assignments = { ...s.assignments }
      if (folderId && s.folders.some((f) => f.id === folderId)) assignments[resumeId] = folderId
      else delete assignments[resumeId]
      return { ...s, assignments }
    })
    save(moveResume(resumeId, folderId))
  },
}

/** Tags are free words on a resume, for example "Design" or "2026". */
export const tagActions = {
  set: (resumeId: string, tags: string[]) => {
    const clean = [...new Set(tags.map((t) => t.trim().slice(0, 24)).filter(Boolean))]
    update((s) => {
      const next = { ...s.tags }
      if (clean.length) next[resumeId] = clean
      else delete next[resumeId]
      return { ...s, tags: next }
    })
    save(setResumeTags(resumeId, clean))
  },
}

/** "New resume" inside a folder: remembered until the new CV gets its first saved id. */
let pendingFolderId: string | null = null
export const pendingFolder = {
  set: (folderId: string) => { pendingFolderId = folderId },
  clear: () => { pendingFolderId = null },
  /** Files a freshly saved resume into the folder it was created from, if any. */
  apply: (resumeId: string) => {
    if (pendingFolderId) { folderActions.assign(resumeId, pendingFolderId); pendingFolderId = null }
  },
}
