'use client'

import { useEffect, useRef, useState } from 'react'
import { saveResume } from '../actions'
import { pendingFolder } from '../folders/store'
import { readProfile, setProfile } from '@/features/profile/store'
import { fillFromProfile, newCvFromProfile, upgradeLegacyDates } from '../model/profile'
import type { CvDocument } from '../schema'
import type { StudioMode } from './studio-mode'

/** Picks the starting document: the saved CV, otherwise the sample CV. Browser only. */
export function loadInitialDocument(server: CvDocument | null, mode: StudioMode = 'resume'): CvDocument {
  // The profile is edited as it is: it is where the details come from.
  if (mode === 'profile') return server ? upgradeLegacyDates(server) : readProfile()
  // A brand new CV starts with the details saved in the dashboard profile.
  return server ? fillFromProfile(upgradeLegacyDates(server), readProfile()) : newCvFromProfile(readProfile(), '')
}

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'failed'

/** A CV must be named before it is saved. */
const titleOf = (doc: CvDocument) => doc.title.trim()

/**
 * Saves the CV to Neon a moment after the person stops editing. A new CV gets its id on the
 * first save and the URL is updated in place. Saves run one after another, so a new CV is never created twice.
 */
export function useAutosave(resumeId: string | null, doc: CvDocument, mode: StudioMode = 'resume') {
  const [status, setStatus] = useState<SaveStatus>('idle')
  const idRef = useRef(resumeId)
  const first = useRef(true)
  const queue = useRef<Promise<void>>(Promise.resolve())

  useEffect(() => {
    if (first.current) { first.current = false; return }
    // The profile needs no name: every change goes to the profile, which saves itself.
    if (mode === 'profile') { setProfile(doc); return }
    if (!titleOf(doc)) return
    const t = setTimeout(() => {
      queue.current = queue.current.then(async () => {
        setStatus('saving')
        const id = idRef.current
        const res = await saveResume(id, { title: titleOf(doc), data: doc }).catch(() => null)
        if (!res?.ok) { setStatus('failed'); return }
        if (!id) {
          idRef.current = res.id
          // A CV started from inside a folder is filed there.
          pendingFolder.apply(res.id)
          // Rewrites the URL without a navigation, so the editor keeps its state and history.
          window.history.replaceState(null, '', `/studio/${res.id}`)
        }
        setStatus('saved')
      })
    }, 1500)
    return () => clearTimeout(t)
  }, [doc, mode])

  return status
}
