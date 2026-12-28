'use client'

import { Suspense, use, useEffect, useState } from 'react'
import { browser } from 'react-dom'
import { loadInitialDocument, useAutosave } from '../state/persistence'
import { newestDoc } from '../state/live-docs'
import { StudioProvider, useStudio } from '../state/studio-context'
import { StudioModeContext, type StudioMode } from '../state/studio-mode'
import type { CvDocument } from '../schema'
import { ContactModal } from './contact-modal'
import { Inspector } from './inspector/inspector'
import { Sheet } from './sheet/sheet'
import { Toolbar } from './toolbar/toolbar'

type Props = {
  /** Saved id, or null for a CV that has not been saved yet. */
  resumeId: string | null
  /** The saved CV from the database, if there is one. */
  initial: CvDocument | null
  /** When the saved CV was last changed (ms). */
  savedAt?: number
  /** 'profile' edits your profile instead of a saved CV. Default 'resume'. */
  mode?: StudioMode
}

function Workspace() {
  const { ui } = useStudio()
  const { closeBars } = ui

  // Escape closes any open toolbar menu.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeBars() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [closeBars])

  return (
    <>
      <div className="st-app">
        <Toolbar />
        <div className="st-main">
          {!ui.preview && <Inspector />}
          <main className="st-canvas">
            <Sheet />
          </main>
        </div>
      </div>
      <ContactModal />
    </>
  )
}

function BrowserStudio({ resumeId, initial, savedAt = 0, mode = 'resume' }: Props) {
  // The starting document is filled from the profile, which lives in the browser.
  use(browser('CV Studio fills contact details from the in-browser profile'))
  const [start] = useState(() => loadInitialDocument(newestDoc(resumeId, savedAt) ?? initial, mode))
  const { save } = useAutosave(resumeId, mode)
  return (
    <StudioModeContext.Provider value={mode}>
      <StudioProvider resumeId={resumeId} initial={start} onChange={save}>{() => <Workspace />}</StudioProvider>
    </StudioModeContext.Provider>
  )
}

/** The full CV editor. Must sit inside an element with the `cv-studio` class. */
export function CvStudio(props: Props) {
  return (
    <Suspense fallback={<p style={{ margin: 0, padding: 28, fontSize: 13, color: '#5B6579' }}>Loading CV Studio…</p>}>
      <BrowserStudio {...props} />
    </Suspense>
  )
}
