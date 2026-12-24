'use client'

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { sectionKind } from '../../model/catalog'
import { sectionTone, type ColumnView } from '../../model/theme'
import { useStudio } from '../../state/studio-context'
import { ContactStrip } from './contact-strip'
import { clearSpacers, paginate } from './paginate'
import { SectionShell } from './section-shell'
import { SECTION_RENDERERS } from './sections/registry'
import { SheetHeader } from './sheet-header'

function SheetColumn({ view }: { view: ColumnView }) {
  const { theme, drag } = useStudio()
  const st = drag.state
  const tone = sectionTone(theme, view.side)
  const ring = st.drag && !st.over && st.overCol === view.col ? 'inset 0 0 0 3px rgba(43,181,138,.75)' : 'none'

  return (
    <div
      onDragOver={drag.columnOver(view.col)} onDrop={drag.dropTo(view.col, '')}
      style={{
        boxShadow: ring, transition: 'box-shadow .12s', flex: view.flex, minWidth: 0, background: view.bg, color: view.color,
        padding: view.pad, display: 'flex', flexDirection: 'column', gap: theme.secGap,
      }}
    >
      {view.ids.map((id, i) => {
        const { Body, headingGap } = SECTION_RENDERERS[sectionKind(id)]
        return (
          <SectionShell key={id} id={id} col={view.col} tone={tone} index={i} count={view.ids.length} headingGap={headingGap}>
            <Body id={id} tone={tone} />
          </SectionShell>
        )
      })}
    </div>
  )
}

const PREVIEW_MARGIN = 24

/**
 * Preview fills the screen: the browser goes full screen and the page is
 * zoomed to the window width. Leaving full screen (Esc) leaves preview.
 */
function usePreviewZoom(area: RefObject<HTMLDivElement | null>, active: boolean, pageWidth: string, exit: () => void) {
  const [winWidth, setWinWidth] = useState(0)

  useEffect(() => {
    if (!active) return
    // The preview area, not the window, so its own scrollbar is left out.
    const measure = () => setWinWidth(area.current?.clientWidth || document.documentElement.clientWidth)
    measure()
    window.addEventListener('resize', measure)

    document.documentElement.requestFullscreen?.().catch(() => { /* refused: still shown full-window */ })
    // Esc in browser full screen never reaches keydown, so watch for the exit instead.
    const onFs = () => { if (!document.fullscreenElement) exit() }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') exit() }
    document.addEventListener('fullscreenchange', onFs)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('resize', measure)
      document.removeEventListener('fullscreenchange', onFs)
      window.removeEventListener('keydown', onKey)
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    }
  }, [area, active, exit])

  if (!active || !winWidth) return null
  return Math.max(0.3, (winWidth - PREVIEW_MARGIN * 2) / parseFloat(pageWidth))
}

/**
 * Counts the pages the CV fills and grows the sheet to whole pages, so a long
 * CV shows as separate A4/Letter pages while editing. The count is written
 * straight to the element (--pages) to avoid a render per keystroke.
 */
function usePageCount(sheet: RefObject<HTMLDivElement | null>, pageHeight: number) {
  const [pages, setPages] = useState(1)
  useEffect(() => {
    const el = sheet.current
    if (!el) return
    let frame = 0
    const measure = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        // Lay out at one page high, so a shorter CV can drop back to fewer pages.
        el.style.setProperty('--pages', '1')
        const n = paginate(el, pageHeight)
        el.style.setProperty('--pages', String(n))
        setPages(n)
        // Our own spacer and --pages changes are not edits: drop them so they don't start another pass.
        mo.takeRecords()
      })
    }
    const mo = new MutationObserver((ms) => { if (ms.some((m) => m.target !== el)) measure() })
    mo.observe(el, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['style', 'class'] })
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    measure()
    return () => { cancelAnimationFrame(frame); ro.disconnect(); mo.disconnect(); clearSpacers(el) }
  }, [sheet, pageHeight])
  return pages
}

const MIN_FIT = 0.5
const MAX_FIT = 1.4

/**
 * How much to enlarge or shrink the sheet so it fills the canvas next to the side panel.
 * The zoom control in the top bar is applied on top of this.
 */
function useFitToWidth(pageWidth: string) {
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const canvas = document.querySelector<HTMLElement>('.st-canvas')
    if (!canvas) return
    const measure = () => {
      const cs = getComputedStyle(canvas)
      setWidth(canvas.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(canvas)
    return () => ro.disconnect()
  }, [])
  if (width <= 0) return 1
  return Math.max(MIN_FIT, Math.min(MAX_FIT, width / parseFloat(pageWidth)))
}

/** The printable CV page with everything on it. */
export function Sheet() {
  const { theme, columns, ui } = useStudio()
  const prev = ui.preview ? 'prev' : ''
  const area = useRef<HTMLDivElement>(null)
  const fitZoom = usePreviewZoom(area, ui.preview, theme.sw, ui.exitPreview)
  const widthFit = useFitToWidth(theme.sw)
  const sheetRef = useRef<HTMLDivElement>(null)
  const pages = usePageCount(sheetRef, parseFloat(theme.sh))

  return (
    // Centred column; "safe" keeps the left edge reachable when the window is narrower than the page.
    <div ref={area} className={`shw ${prev}`} style={{ overflowX: 'auto', paddingBottom: 8, display: 'flex', flexDirection: 'column', alignItems: 'safe center' }}>
      {ui.preview && (
        <button className="pexit" onClick={ui.exitPreview} aria-label="Exit preview">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" /></svg>
          Exit preview
        </button>
      )}
      <div className="fwrap">
      <div className="sframe">
      <div
        ref={sheetRef} className={`sheet ${prev}`} dir={theme.dir}
        style={{
          ['--ph' as string]: theme.sh, width: theme.sw, minHeight: 'calc(var(--ph) * var(--pages, 1))', position: 'relative', flex: 'none', background: '#fff', color: '#1d2430',
          boxShadow: '0 2px 4px rgba(20,22,26,.08),0 12px 32px rgba(20,22,26,.12)', zoom: fitZoom ?? theme.zoom * widthFit, fontFamily: theme.font,
          fontSize: theme.fs, wordSpacing: theme.ws, letterSpacing: theme.ls, lineHeight: 1.5, display: 'flex', flexDirection: 'column',
        } as CSSProperties}
      >
        <SheetHeader />
        <ContactStrip />
        <div style={{ display: 'flex', flexDirection: theme.bodyDir, flex: '1 1 auto', alignItems: 'stretch' }}>
          {columns.map((view) => <SheetColumn key={view.col} view={view} />)}
        </div>
        {theme.footer && (
          <footer style={{ background: '#fff', color: '#6b7280', fontSize: 11.5, padding: '10px 40px 16px', display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <span>{theme.footDate}</span><span>{theme.footPage}</span>
          </footer>
        )}
        {/* The gap between pages, drawn over the sheet like a PDF viewer. Not printed. */}
        {Array.from({ length: pages - 1 }, (_, k) => (
          <div key={k} className="pgap" aria-hidden="true" style={{ top: `calc(var(--ph) * ${k + 1})` }}>
            <span>Page {k + 2} of {pages}</span>
          </div>
        ))}
        {pages > 1 && <div className="pgnum" aria-hidden="true">Page 1 of {pages}</div>}
      </div>
      </div>
      </div>
    </div>
  )
}
