'use client'

import { useEffect, useRef, useState } from 'react'
import { saveResume } from '../actions'
import { pendingFolder, rekeyResume } from '../folders/store'
import { isLocalId } from '../library/local'
import { readProfile } from '@/features/profile/store'
import { sampleDocument } from '../model/defaults'
import { withProfile } from '../model/profile'
import { CvDocumentSchema, type CvDocument } from '../schema'

const draftKey = (resumeId: string | null) => `cvstudio:${resumeId ?? 'new'}`

type Draft = { at: number; doc: unknown }

/**
 * Picks the starting document: a local draft newer than the server copy wins,
 * otherwise the server copy, otherwise the sample CV. Browser only.
 */
export function loadInitialDocument(resumeId: string | null, server: CvDocument | null, serverUpdatedAt?: string): CvDocument {
  try {
    const raw = window.localStorage.getItem(draftKey(resumeId))
    if (raw) {
      const draft = JSON.parse(raw) as Draft
      const serverAt = serverUpdatedAt ? Date.parse(serverUpdatedAt) : 0
      if (!server || draft.at > serverAt) {
        const parsed = CvDocumentSchema.safeParse(draft.doc)
        if (parsed.success) return parsed.data
      }
    }
  } catch { /* corrupt or blocked storage: fall through */ }
  // A brand new CV starts with the details saved in the dashboard profile.
  return server ?? withProfile(sampleDocument(), readProfile())
}

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'local'

/** A CV must be named: without a name it is kept as a local draft only. */
const titleOf = (doc: CvDocument) => doc.title.trim()

/**
 * Keeps a local draft on every change (instant, works offline) and saves to
 * the backend a moment after the person stops editing. A new CV gets its
 * backend id on first save and the URL is updated in place.
 */
export function useAutosave(resumeId: string | null, doc: CvDocument) {
  const [status, setStatus] = useState<SaveStatus>('idle')
  const idRef = useRef(resumeId)
  const first = useRef(true)

  useEffect(() => {
    try {
      window.localStorage.setItem(draftKey(idRef.current), JSON.stringify({ at: Date.now(), doc } satisfies Draft))
    } catch { /* storage full or blocked */ }

    if (first.current) { first.current = false; return }
    if (!titleOf(doc)) return
    const t = setTimeout(async () => {
      setStatus('saving')
      // A resume that only exists in this browser is created on the server the first time it can be saved.
      const serverId = isLocalId(idRef.current) ? null : idRef.current
      const res = await saveResume(serverId, { title: titleOf(doc), data: doc }).catch(() => null)
      if (!res?.ok) { setStatus('local'); return }
      if (!serverId) {
        const from = idRef.current
        try {
          window.localStorage.setItem(draftKey(res.id), window.localStorage.getItem(draftKey(from)) || '')
          window.localStorage.removeItem(draftKey(from))
        } catch { /* ignore */ }
        if (from) rekeyResume(from, res.id)
        idRef.current = res.id
        // A CV started from inside a folder is filed there.
        pendingFolder.apply(res.id)
        // Rewrites the URL without a navigation, so the editor keeps its state and history.
        window.history.replaceState(null, '', `/studio/${res.id}`)
      }
      setStatus('saved')
    }, 1500)
    return () => clearTimeout(t)
  }, [doc])

  return status
}
