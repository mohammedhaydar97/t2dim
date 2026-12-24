import { useSyncExternalStore } from 'react'
import { readProfile } from '@/features/profile/store'
import { sampleDocument } from '../model/defaults'
import { withProfile } from '../model/profile'
import { CvDocumentSchema, type CvDocument } from '../schema'

// Resumes live in the browser until the backend exists. Each one is a draft
// saved by the studio under "cvstudio:<id>". "new" is the studio's unsaved slot.
const PREFIX = 'cvstudio:'

export const isLocalId = (id: string | null) => !!id && id.startsWith('local-')
export const newLocalId = () => 'local-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)

export type LocalResume = {
  id: string
  title: string
  /** The person's name on the CV. */
  name: string
  template: string
  updatedAt: number
  doc: CvDocument
}

type Draft = { at: number; doc: unknown }

function readAll(): LocalResume[] {
  const out: LocalResume[] = []
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (!key?.startsWith(PREFIX)) continue
      const draft = JSON.parse(localStorage.getItem(key) || 'null') as Draft | null
      const parsed = draft && CvDocumentSchema.safeParse(draft.doc)
      if (!parsed || !parsed.success) continue
      const doc = parsed.data
      out.push({ id: key.slice(PREFIX.length), title: doc.title, name: doc.content.name, template: doc.settings.tpl, updatedAt: draft!.at || 0, doc })
    }
  } catch { /* storage blocked: no local resumes */ }
  return out
}

let cache: LocalResume[] | null = null
const listeners = new Set<() => void>()
const invalidate = () => { cache = null; listeners.forEach((l) => l()) }

function subscribe(l: () => void) {
  listeners.add(l)
  const onStorage = (e: StorageEvent) => { if (!e.key || e.key.startsWith(PREFIX)) invalidate() }
  window.addEventListener('storage', onStorage)
  return () => { listeners.delete(l); window.removeEventListener('storage', onStorage) }
}

/** All resumes saved in this browser. null on the server and while hydrating. */
export const useLocalResumes = () => useSyncExternalStore(subscribe, () => (cache ??= readAll()), () => null)

const write = (id: string, doc: CvDocument) => {
  try { localStorage.setItem(PREFIX + id, JSON.stringify({ at: Date.now(), doc } satisfies Draft)) } catch { /* storage full */ }
  invalidate()
}

export const localActions = {
  /** A new CV with the given name, starting from the saved profile details. Returns its id. */
  create: (title: string): string => {
    const id = newLocalId()
    write(id, { ...withProfile(sampleDocument(), readProfile()), title: title.trim().slice(0, 60) })
    return id
  },
  rename: (r: LocalResume, title: string) => write(r.id, { ...r.doc, title: title.trim().slice(0, 60) }),
  duplicate: (r: LocalResume): string => {
    const id = newLocalId()
    write(id, { ...r.doc, title: `${r.title || 'Untitled'} copy`.slice(0, 60) })
    return id
  },
  remove: (id: string) => {
    try { localStorage.removeItem(PREFIX + id) } catch { /* ignore */ }
    invalidate()
  },
}
