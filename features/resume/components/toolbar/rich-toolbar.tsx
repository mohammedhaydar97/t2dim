'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { safeHref } from '../../model/richtext'

type State = { show: boolean; top: number; sel: boolean; b: boolean; i: boolean; u: boolean; sub: boolean; sup: boolean; link: string; align: string }
const IDLE: State = { show: false, top: 80, sel: false, b: false, i: false, u: false, sub: false, sup: false, link: '', align: '' }

const activeField = () => (document.activeElement as HTMLElement | null)?.closest<HTMLElement>('[data-rich]') ?? null

/** The link around the start of the selection, if any. */
function linkAtSelection(field: HTMLElement | null): HTMLAnchorElement | null {
  const sel = window.getSelection()
  if (!field || !sel?.anchorNode) return null
  const node = sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : (sel.anchorNode as HTMLElement)
  const a = node?.closest('a') ?? null
  return a && field.contains(a) ? a : null
}

const Ico = ({ d, children }: { d?: string; children?: ReactNode }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d ? <path d={d} /> : children}
  </svg>
)

type BtnProps = { label: string; on: boolean; disabled: boolean; onClick: () => void; children: ReactNode }

/** A toolbar button. It never takes focus, so the selected text stays selected. */
function RtBtn({ label, on, disabled, onClick, children }: BtnProps) {
  return (
    <button type="button" className="rtbtn" aria-label={label} title={label} aria-pressed={on} disabled={disabled} onMouseDown={(e) => e.preventDefault()} onClick={onClick}>
      {children}
    </button>
  )
}

/**
 * Appears while a text field that allows it is being edited. It formats only
 * the text that is selected: bold, italic, underline, sub/superscript and links.
 */
export function RichToolbar() {
  const [st, setSt] = useState<State>(IDLE)
  const [linking, setLinking] = useState(false)
  const [url, setUrl] = useState('')
  const saved = useRef<Range | null>(null)
  const urlBox = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const read = () => {
      if (linking) return
      const field = activeField()
      if (!field) { setSt((s) => (s.show ? { ...s, show: false } : s)); return }
      const sel = window.getSelection()
      const grid = document.querySelector('.st-top')
      const q = (c: string) => { try { return document.queryCommandState(c) } catch { return false } }
      setSt({
        show: true,
        top: Math.max(0, grid?.getBoundingClientRect().bottom ?? 0) + 8,
        sel: !!sel && !sel.isCollapsed && field.contains(sel.anchorNode),
        b: q('bold'), i: q('italic'), u: q('underline'), sub: q('subscript'), sup: q('superscript'),
        link: linkAtSelection(field)?.getAttribute('href') || '',
        align: field.dataset.align || '',
      })
    }
    document.addEventListener('selectionchange', read)
    document.addEventListener('focusin', read)
    document.addEventListener('focusout', () => setTimeout(read, 0))
    window.addEventListener('scroll', read, { passive: true })
    return () => {
      document.removeEventListener('selectionchange', read)
      document.removeEventListener('focusin', read)
      window.removeEventListener('scroll', read)
    }
  }, [linking])

  // "Add a link" buttons next to list items select the item and ask for the link box.
  useEffect(() => {
    const open = () => {
      const sel = window.getSelection()
      if (!sel?.rangeCount || sel.isCollapsed) return
      saved.current = sel.getRangeAt(0).cloneRange()
      setUrl('')
      setLinking(true)
      setTimeout(() => urlBox.current?.focus(), 0)
    }
    window.addEventListener('cv:rich-link', open)
    return () => window.removeEventListener('cv:rich-link', open)
  }, [])

  if (!st.show && !linking) return null

  const run = (cmd: string) => {
    if (!st.sel) return
    document.execCommand(cmd)
    const field = activeField()
    field?.dispatchEvent(new Event('input', { bubbles: true }))
    setSt((s) => ({ ...s }))
  }

  /** Aligns the whole field being edited. Pressing the same button again goes back to the template's own. */
  const align = (to: string) => {
    const field = activeField()
    if (!field) return
    const next = field.dataset.align === to ? '' : to
    if (next) field.dataset.align = next
    else delete field.dataset.align
    field.dispatchEvent(new Event('input', { bubbles: true }))
    setSt((s) => ({ ...s, align: next }))
  }

  const startLink = () => {
    if (st.link) { run('unlink'); return }
    const sel = window.getSelection()
    if (!st.sel || !sel?.rangeCount) return
    saved.current = sel.getRangeAt(0).cloneRange()
    setUrl('')
    setLinking(true)
    setTimeout(() => urlBox.current?.focus(), 0)
  }

  const applyLink = () => {
    const href = safeHref(url)
    const range = saved.current
    setLinking(false)
    if (!href || !range) return
    // Back into the field with the same words selected, then wrap them.
    const field = (range.commonAncestorContainer.nodeType === 3 ? range.commonAncestorContainer.parentElement : (range.commonAncestorContainer as HTMLElement))?.closest<HTMLElement>('[data-rich]')
    field?.focus()
    const sel = window.getSelection()
    sel?.removeAllRanges()
    sel?.addRange(range)
    document.execCommand('createLink', false, href)
  }

  const cancelLink = () => {
    const range = saved.current
    setLinking(false)
    if (!range) return
    const field = (range.commonAncestorContainer.nodeType === 3 ? range.commonAncestorContainer.parentElement : (range.commonAncestorContainer as HTMLElement))?.closest<HTMLElement>('[data-rich]')
    field?.focus()
    const sel = window.getSelection()
    sel?.removeAllRanges()
    sel?.addRange(range)
  }

  return (
    <div className="np rtb" role="toolbar" aria-label="Text formatting" style={{ top: st.top }} onMouseDown={(e) => { if (!(e.target as HTMLElement).closest('input')) e.preventDefault() }}>
      {linking ? (
        <form className="rtlink" onSubmit={(e) => { e.preventDefault(); applyLink() }}>
          <input
            ref={urlBox} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Paste or type a link, then Enter"
            aria-label="Link address" onKeyDown={(e) => { if (e.key === 'Escape') cancelLink() }}
          />
          <button type="submit" className="rtgo" disabled={!safeHref(url)}>Add link</button>
          <button type="button" className="rtbtn" aria-label="Cancel" onClick={cancelLink}><Ico d="M6 6l12 12M18 6L6 18" /></button>
        </form>
      ) : (
        <>
          <RtBtn label="Bold (Ctrl+B)" on={st.b} disabled={!st.sel} onClick={() => run('bold')}><Ico d="M7 5h6a3.5 3.5 0 010 7H7zM7 12h7a3.5 3.5 0 010 7H7z" /></RtBtn>
          <RtBtn label="Italic (Ctrl+I)" on={st.i} disabled={!st.sel} onClick={() => run('italic')}><Ico d="M19 4h-9M14 20H5M15 4L9 20" /></RtBtn>
          <RtBtn label="Underline (Ctrl+U)" on={st.u} disabled={!st.sel} onClick={() => run('underline')}><Ico d="M6 4v7a6 6 0 0012 0V4M4 21h16" /></RtBtn>
          <RtBtn label="Subscript" on={st.sub} disabled={!st.sel} onClick={() => run('subscript')}><Ico d="M4 5l8 9M12 5l-8 9M19 20h-4c0-2 4-2.5 4-4.5a2 2 0 00-4 0" /></RtBtn>
          <RtBtn label="Superscript" on={st.sup} disabled={!st.sel} onClick={() => run('superscript')}><Ico d="M4 8l8 9M12 8l-8 9M19 9h-4c0-2 4-2.5 4-4.5a2 2 0 00-4 0" /></RtBtn>
          <span className="rtdiv" />
          <RtBtn label="Align left" on={st.align === 'left'} disabled={false} onClick={() => align('left')}><Ico d="M4 6h16M4 12h10M4 18h13" /></RtBtn>
          <RtBtn label="Align center" on={st.align === 'center'} disabled={false} onClick={() => align('center')}><Ico d="M4 6h16M7 12h10M5.5 18h13" /></RtBtn>
          <RtBtn label="Align right" on={st.align === 'right'} disabled={false} onClick={() => align('right')}><Ico d="M4 6h16M10 12h10M7 18h13" /></RtBtn>
          <span className="rtdiv" />
          <RtBtn label={st.link ? 'Remove link' : 'Add link'} on={!!st.link} disabled={!st.sel && !st.link} onClick={startLink}>
            <Ico><path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 00-5.7 0l-3 3A4 4 0 0011 18.7l1-1" /></Ico>
          </RtBtn>
          <RtBtn label="Open link" on={false} disabled={!st.link} onClick={() => window.open(st.link, '_blank', 'noopener,noreferrer')}>
            <Ico d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5" />
          </RtBtn>
        </>
      )}
    </div>
  )
}
