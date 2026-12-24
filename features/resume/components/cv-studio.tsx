'use client'

import { Suspense, use, useEffect, useState } from 'react'
import { browser } from 'react-dom'
import { loadInitialDocument, useAutosave } from '../state/persistence'
import { StudioProvider, useStudio } from '../state/studio-context'
import type { CvDocument } from '../schema'
import { ContactModal } from './contact-modal'
import { Inspector } from './inspector/inspector'
import { Sheet } from './sheet/sheet'
import { Toolbar } from './toolbar/toolbar'

type Props = {
  /** Backend id, or null for a CV that has not been saved yet. */
  resumeId: string | null
  /** The saved CV from the backend, if there is one. */
  initial: CvDocument | null
  updatedAt?: string
}

function Workspace({ resumeId }: { resumeId: string | null }) {
  const { doc, ui } = useStudio()
  useAutosave(resumeId, doc)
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

function BrowserStudio({ resumeId, initial, updatedAt }: Props) {
  // The starting document can come from a local draft, so it is read in the browser.
  use(browser('CV Studio restores unsaved drafts from localStorage'))
  const [start] = useState(() => loadInitialDocument(resumeId, initial, updatedAt))
  return <StudioProvider initial={start}>{() => <Workspace resumeId={resumeId} />}</StudioProvider>
}

/** The full CV editor. Must sit inside an element with the `cv-studio` class. */
export function CvStudio(props: Props) {
  return (
    <Suspense fallback={<p style={{ margin: 0, padding: 28, fontSize: 13, color: '#5B6579' }}>Loading CV Studio…</p>}>
      <BrowserStudio {...props} />
    </Suspense>
  )
}
