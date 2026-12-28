import { createMemoryStore } from '@/lib/memory-store'
import type { CvDocument } from '../schema'

// The latest version of every CV edited in this tab. The Resumes page and the studio show it straight away,
// without waiting for the save to reach Neon. A page refresh clears it and the saved copy is used.
const store = createMemoryStore<Record<string, { at: number; doc: CvDocument }>>(() => ({}))

export const useLiveDocs = store.use
export const putLiveDoc = (id: string, doc: CvDocument) => store.update((all) => ({ ...all, [id]: { at: Date.now(), doc } }))

/** Records an edit made in the studio. CVs are named on the Resumes page, so a name given there since is kept. */
export function putStudioEdit(id: string, doc: CvDocument): CvDocument {
  const named = { ...doc, title: store.get()[id]?.doc.title || doc.title }
  putLiveDoc(id, named)
  return named
}

/** The version edited in this tab, unless the saved copy is newer (for example edited in another tab). */
export function newestDoc(id: string | null, savedAt: number): CvDocument | null {
  const live = id ? store.get()[id] : undefined
  return live && live.at > savedAt ? live.doc : null
}
