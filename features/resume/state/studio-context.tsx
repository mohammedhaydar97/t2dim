'use client'

import { createContext, use, useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { copyRich, copyText } from '../export/download'
import { hiddenSections, type HiddenMap } from '../model/layout'
import { buildColumns, buildTheme, type ColumnView, type SheetTheme } from '../model/theme'
import type { CvDocument } from '../schema'
import { createStudioActions, type StudioActions } from './actions'
import { useLiveDocs } from './live-docs'
import { useCvHistory } from './use-cv-history'

export type Bar = '' | 'download' | 'copy'
export type ModalTab = '' | 'main' | 'social'

type StudioUi = {
  bar: Bar
  toggleBar: (b: Exclude<Bar, ''>) => void
  closeBars: () => void
  preview: boolean
  togglePreview: () => void
  /** Leaves the full-screen preview. Stable, so it is safe in effect dependencies. */
  exitPreview: () => void
  modal: ModalTab
  setModal: (m: ModalTab) => void
  /** Section id (or "all") highlighted after a copy. */
  highlight: string
  toast: string
  /** Copies text, highlights what was copied and shows a toast. */
  copyAndFlash: (highlightId: string, text: string, okMsg: string, html?: string) => void
  /** Shows a short message under the toolbar. */
  flash: (msg: string) => void
  /** True when the CV has a name. If not, focuses the name field and says why. */
  requireTitle: () => boolean
}

type StudioValue = {
  doc: CvDocument
  off: HiddenMap
  theme: SheetTheme
  columns: ColumnView[]
  actions: StudioActions
  history: { undo: () => void; redo: () => void; canUndo: boolean; canRedo: boolean }
  ui: StudioUi
}

const StudioContext = createContext<StudioValue | null>(null)

export function useStudio() {
  const v = use(StudioContext)
  if (!v) throw new Error('useStudio must be used inside <StudioProvider>')
  return v
}

export function StudioProvider({ resumeId, initial, onChange, children }: { resumeId: string | null; initial: CvDocument; onChange: (doc: CvDocument) => void; children: (doc: CvDocument) => ReactNode }) {
  const { doc: edited, commit, undo, redo, getDoc, canUndo, canRedo } = useCvHistory(initial, onChange)
  // The Resumes page can rename this CV while the studio is kept in the background: show the new name.
  const title = (useLiveDocs() ?? {})[resumeId ?? '']?.doc.title || edited.title
  const doc = useMemo(() => (title === edited.title ? edited : { ...edited, title }), [edited, title])
  const actions = useMemo(() => createStudioActions(commit, getDoc), [commit, getDoc])

  const [bar, setBar] = useState<Bar>('')
  const [preview, setPreview] = useState(false)
  const [modal, setModal] = useState<ModalTab>('')
  const [highlight, setHighlight] = useState('')
  const [toast, setToast] = useState('')
  const exitPreview = useCallback(() => setPreview(false), [])
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const flash = useCallback((msg: string) => {
    setToast(msg)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => { setHighlight(''); setToast('') }, 2600)
  }, [])

  const copyAndFlash = useCallback((id: string, text: string, okMsg: string, html?: string) => {
    setHighlight(id)
    ;(html ? copyRich(html, text) : copyText(text)).then((ok) => {
      setToast(ok ? okMsg : 'Could not copy here. Use the PDF or Word download.')
      clearTimeout(timer.current)
      timer.current = setTimeout(() => { setHighlight(''); setToast('') }, 2600)
    })
  }, [])

  const off = useMemo(() => hiddenSections(doc), [doc])
  const theme = useMemo(() => buildTheme(doc, off), [doc, off])
  const columns = useMemo(() => buildColumns(doc, theme, off), [doc, theme, off])

  const value: StudioValue = {
    doc, off, theme, columns, actions,
    history: { undo, redo, canUndo, canRedo },
    ui: {
      bar,
      toggleBar: (b) => setBar((cur) => (cur === b ? '' : b)),
      closeBars: () => setBar(''),
      preview,
      togglePreview: () => { setPreview((p) => !p); setBar('') },
      exitPreview,
      modal, setModal, highlight, toast, copyAndFlash, flash,
      // Naming happens on the Resumes page, so nothing here waits for a name.
      requireTitle: () => true,
    },
  }

  return <StudioContext value={value}>{children(doc)}</StudioContext>
}
