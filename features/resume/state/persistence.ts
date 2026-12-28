'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { saveResume } from '../actions'
import { pendingFolder } from '../folders/store'
import { readProfile, setProfile } from '@/features/profile/store'
import { fillFromProfile, newCvFromProfile, upgradeLegacyDates } from '../model/profile'
import { unwrap } from '../model/richtext'
import type { CvDocument, Job } from '../schema'
import { putStudioEdit } from './live-docs'
import type { StudioMode } from './studio-mode'

/** Paragraphs saved with the line breaks of the page they were pasted from fill the width again. */
function unwrapParagraphs(doc: CvDocument): CvDocument {
  const jobs = (list: Job[]) => list.map((j) => ({ ...j, desc: unwrap(j.desc) }))
  const c = doc.content
  return { ...doc, content: { ...c, summary: unwrap(c.summary), exp: jobs(c.exp), vol: jobs(c.vol) } }
}

/** Picks the starting document: the saved CV, otherwise the sample CV. Browser only. */
export function loadInitialDocument(server: CvDocument | null, mode: StudioMode = 'resume'): CvDocument {
  return unwrapParagraphs(startingDocument(server, mode))
}

function startingDocument(server: CvDocument | null, mode: StudioMode): CvDocument {
  // The profile is edited as it is: it is where the details come from.
  if (mode === 'profile') return server ? upgradeLegacyDates(server) : readProfile()
  // A brand new CV starts with the details saved in the dashboard profile.
  return server ? fillFromProfile(upgradeLegacyDates(server), readProfile()) : newCvFromProfile(readProfile(), '')
}

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'failed'

/** A CV must be named before it is saved. */
const titleOf = (doc: CvDocument) => doc.title.trim()

/**
 * Saves the CV to Neon a moment after the person stops editing, and at once when they leave the studio. A new CV
 * gets its id on the first save and the URL is updated in place. Saves run one after another, so a new CV is never
 * created twice. Edits call `save` directly, not through an effect: effects do not run while the studio is hidden.
 */
export function useAutosave(resumeId: string | null, mode: StudioMode = 'resume') {
  const [status, setStatus] = useState<SaveStatus>('idle')
  const idRef = useRef(resumeId)
  /** The newest edit that no save has picked up yet. */
  const pending = useRef<CvDocument | null>(null)
  const open = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const queue = useRef<Promise<void>>(Promise.resolve())

  const flush = useCallback(() => {
    queue.current = queue.current.then(async () => {
      const next = pending.current
      if (!next) return
      pending.current = null
      setStatus('saving')
      const id = idRef.current
      const res = await saveResume(id, { title: titleOf(next), data: next }).catch(() => null)
      if (!res?.ok) {
        pending.current ??= next // kept, so the next save or leaving the studio tries again
        setStatus('failed')
        return
      }
      if (!id) {
        idRef.current = res.id
        // A CV started from inside a folder is filed there.
        pendingFolder.apply(res.id)
        // Rewrites the URL without a navigation, so the editor keeps its state and history.
        if (open.current) window.history.replaceState(null, '', `/studio/${res.id}`)
      }
      setStatus('saved')
    })
  }, [])

  /** Call with the new document on every edit. */
  const save = useCallback((doc: CvDocument) => {
    // The profile needs no name: every change goes to the profile, which saves itself.
    if (mode === 'profile') { setProfile(doc); return }
    const next = idRef.current ? putStudioEdit(idRef.current, doc) : doc
    if (!titleOf(next)) return
    pending.current = next
    clearTimeout(timer.current)
    // Text committed while the studio is closing is saved at once.
    if (open.current) timer.current = setTimeout(flush, 1500)
    else flush()
  }, [mode, flush])

  // Next.js can keep the studio hidden instead of removing it. This cleanup runs in both cases.
  useEffect(() => {
    open.current = true
    return () => {
      open.current = false
      clearTimeout(timer.current)
      flush()
    }
  }, [flush])

  return { save, status }
}
