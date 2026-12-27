'use client'

import Link from 'next/link'
import { ArrowLeft, ChevronDown, Copy, Download, Eye, EyeOff, Minus, Plus, Redo2, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { Logo } from '@/components/logo'
import { downloadDocx } from '../../export/docx'
import { downloadBlob, fileBaseName, printSheet } from '../../export/download'
import { toPlainText, toWhatsAppText } from '../../export/text'
import { useStudio } from '../../state/studio-context'
import { useStudioMode } from '../../state/studio-mode'
import { RichToolbar } from './rich-toolbar'

const COPIED = 'Copied. Paste it into a message.'
const COPIED_WA = 'Copied for WhatsApp. Paste it into a chat.'
const ZOOM_MIN = 0.5
const ZOOM_MAX = 1.25

type Fmt = 'pdf' | 'docx' | 'txt'
const FORMATS: { id: Fmt; label: string; hint: string }[] = [
  { id: 'pdf', label: 'PDF', hint: 'Best for sending and printing' },
  { id: 'docx', label: 'Word', hint: 'Edit it later in Word or Google Docs' },
  { id: 'txt', label: 'Plain text', hint: 'For online application forms' },
]

/** Pick one or more file formats, then download them all. */
function DownloadMenu() {
  const { doc, ui } = useStudio()
  const [picked, setPicked] = useState<Fmt[]>(['pdf'])
  const open = ui.bar === 'download'
  const toggle = (f: Fmt) => setPicked((p) => (p.includes(f) ? p.filter((x) => x !== f) : [...p, f]))
  const run = () => {
    if (!ui.requireTitle()) return
    const base = fileBaseName(doc.title)
    ui.closeBars()
    if (picked.includes('docx')) downloadDocx(doc)
    if (picked.includes('txt')) downloadBlob(new Blob([toPlainText(doc)], { type: 'text/plain;charset=utf-8' }), `${base}.txt`)
    // The PDF goes last: it opens the print dialog, where "Save as PDF" is chosen.
    if (picked.includes('pdf')) setTimeout(() => printSheet(doc.settings.docSize), 300)
  }
  return (
    <div className="pop-anchor">
      <button type="button" className="st-btn primary" aria-haspopup="true" aria-expanded={open} onClick={() => ui.toggleBar('download')}>
        <Download size={16} aria-hidden="true" />Download<ChevronDown size={14} aria-hidden="true" />
      </button>
      {open && (
        <div className="pop" role="dialog" aria-label="Download">
          <p className="pop-title">File types</p>
          {FORMATS.map((f) => (
            <label key={f.id} className="pop-check">
              <input type="checkbox" checked={picked.includes(f.id)} onChange={() => toggle(f.id)} />
              <span><strong>{f.label}</strong><small>{f.hint}</small></span>
            </label>
          ))}
          <button type="button" className="st-btn primary wide" disabled={!picked.length} onClick={run}>
            {picked.length > 1 ? `Download ${picked.length} files` : 'Download'}
          </button>
        </div>
      )}
    </div>
  )
}

/** Pick a format, then copy the CV in it. */
function CopyMenu() {
  const { doc, off, ui } = useStudio()
  const open = ui.bar === 'copy'
  const copy = (f: 'whatsapp' | 'text') => {
    if (!ui.requireTitle()) return
    ui.closeBars()
    if (f === 'whatsapp') ui.copyAndFlash('', toWhatsAppText(doc, off), COPIED_WA)
    else ui.copyAndFlash('', toPlainText(doc), COPIED)
  }
  return (
    <div className="pop-anchor">
      <button type="button" className="st-btn ghost" aria-haspopup="true" aria-expanded={open} onClick={() => ui.toggleBar('copy')}>
        <Copy size={16} aria-hidden="true" /><span className="st-hide-sm">Copy text</span>
      </button>
      {open && (
        <div className="pop" role="menu" aria-label="Copy as">
          <p className="pop-title">Copy as</p>
          <button type="button" role="menuitem" className="pop-item" onClick={() => copy('whatsapp')}>
            <strong>WhatsApp message</strong><small>Bold headings, ready to paste in a chat</small>
          </button>
          <button type="button" role="menuitem" className="pop-item" onClick={() => copy('text')}>
            <strong>Plain text</strong><small>No formatting at all</small>
          </button>
        </div>
      )}
    </div>
  )
}

/** The app bar across the top of CV Studio. */
export function Toolbar() {
  const { doc, ui, history, actions } = useStudio()
  const profile = useStudioMode() === 'profile'
  const name = profile ? 'My profile' : doc.title || 'Untitled CV'
  const zoom = doc.settings.zoom || 1
  const zoomBy = (d: number) => actions.setSettings({ zoom: Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, Math.round((zoom + d) * 100) / 100)) })

  return (
    <>
      {/* Clicking anywhere outside an open menu closes it. */}
      <button className="np" aria-label="Close menu" onClick={ui.closeBars} style={{ display: ui.bar ? 'block' : 'none', position: 'fixed', inset: 0, background: 'transparent', border: 0, cursor: 'default', zIndex: 40 }} />
      <header className="np st-top">
        <div className="st-top-start">
          <Link href={profile ? '/dashboard/profile' : '/dashboard/resumes'} className="st-back"><ArrowLeft size={16} aria-hidden="true" /><span className="st-hide-sm">{profile ? 'Profile' : 'Resumes'}</span></Link>
          <span className="st-sep" aria-hidden="true" />
          <Logo />
          <span className="st-title" title={name}>{name}</span>
        </div>

        <div className="st-top-mid" role="toolbar" aria-label="Edit and view">
          <button type="button" className="icon-btn" aria-label="Undo" title="Undo" disabled={!history.canUndo} onClick={history.undo}><Undo2 size={18} /></button>
          <button type="button" className="icon-btn" aria-label="Redo" title="Redo" disabled={!history.canRedo} onClick={history.redo}><Redo2 size={18} /></button>
          <span className="st-sep" aria-hidden="true" />
          <div className="zoom" role="group" aria-label="Zoom">
            <button type="button" className="icon-btn" aria-label="Zoom out" disabled={zoom <= ZOOM_MIN} onClick={() => zoomBy(-0.05)}><Minus size={16} /></button>
            <button type="button" className="zoom-val" title="Reset zoom" onClick={() => actions.setSettings({ zoom: 1 })}>{Math.round(zoom * 100)}%</button>
            <button type="button" className="icon-btn" aria-label="Zoom in" disabled={zoom >= ZOOM_MAX} onClick={() => zoomBy(0.05)}><Plus size={16} /></button>
          </div>
        </div>

        <div className="st-top-end">
          {ui.toast && <span className="st-toast" role="status">{ui.toast}</span>}
          <button type="button" className="st-btn ghost" aria-pressed={ui.preview} onClick={ui.togglePreview}>
            {ui.preview ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
            <span className="st-hide-sm">{ui.preview ? 'Back to editing' : 'Preview'}</span>
          </button>
          <CopyMenu />
          <DownloadMenu />
        </div>
      </header>
      <RichToolbar />
    </>
  )
}
