'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** The date fields shared by job and education entries. Months are stored as "yyyy-mm". */
export type DateValue = { start: string; end: string; current: boolean; hideEnd: boolean; hideMonth: boolean }

type Props = { value: DateValue; onChange: (patch: Partial<DateValue>) => void }
type Side = 'start' | 'end'

const yearOf = (v: string) => Number(v.slice(0, 4))

/** A date is a month and year ("2022-03") or just a year ("2022"). */
function fieldText(v: string, hideMonth: boolean) {
  const m = /^(\d{4})(?:-(\d{2}))?$/.exec(v)
  if (!m) return ''
  return hideMonth || !m[2] ? m[1] : `${m[2]} / ${m[1]}`
}

const Arrow = ({ d }: { d: string }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
)

const GAP = 8
const EDGE = 12

/**
 * Keeps the picker next to its date field. It lives outside the page (see DateRange), so it is placed with
 * fixed coordinates: below the field, or above it when there is no room, and always inside the window.
 */
function usePinnedTo(anchor: HTMLElement) {
  const pop = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const place = () => {
      // Hiding the end date moves the picker to the start field: follow whichever field is open.
      const field = anchor.isConnected ? anchor : document.querySelector<HTMLElement>('.dfield[aria-expanded="true"]')
      if (!field) return
      const a = field.getBoundingClientRect()
      const el = pop.current
      if (!el) return
      const w = el.offsetWidth
      const h = el.offsetHeight
      const below = a.bottom + GAP
      const top = below + h > window.innerHeight - EDGE && a.top - GAP - h >= EDGE ? a.top - GAP - h : below
      const left = Math.min(Math.max(EDGE, a.left), window.innerWidth - w - EDGE)
      el.style.top = `${Math.max(EDGE, top)}px`
      el.style.left = `${left}px`
    }
    place()
    window.addEventListener('resize', place)
    // Capture: the canvas and the side panel scroll too, not only the window.
    window.addEventListener('scroll', place, true)
    return () => { window.removeEventListener('resize', place); window.removeEventListener('scroll', place, true) }
  }, [anchor])
  return pop
}

function Picker({ side, value, onChange, anchor }: Props & { side: Side; anchor: HTMLElement }) {
  const popRef = usePinnedTo(anchor)
  const selected = side === 'end' && value.current ? '' : value[side]
  const [year, setYear] = useState(() => yearOf(value[side] || value.start) || new Date().getFullYear())
  const present = side === 'end' && value.current

  return (
    <div ref={popRef} className="dpop" role="dialog" aria-label={`${side === 'start' ? 'Start' : 'End'} date`}>
      {side === 'end' && (
        <>
          <div className="drow">
            <button className="tg" role="switch" aria-checked={value.current} aria-label="Use Present" onClick={() => onChange({ current: !value.current })} />
            <span>Use Present</span>
          </div>
          <hr />
        </>
      )}
      <div className="dyear">
        <button aria-label="Previous year" onClick={() => setYear(year - 1)}><Arrow d="M20 12H5M11 6l-6 6 6 6" /></button>
        <span>{year}</span>
        <button aria-label="Next year" onClick={() => setYear(year + 1)}><Arrow d="M4 12h15M13 6l6 6-6 6" /></button>
      </div>
      <button className="dyearonly" aria-pressed={selected === String(year)} disabled={present} onClick={() => onChange({ [side]: String(year) })}>
        Use {year} only (no month)
      </button>
      <div className="dgrid">
        {MONTHS.map((label, i) => {
          const v = `${year}-${String(i + 1).padStart(2, '0')}`
          return (
            <button key={label} aria-pressed={selected === v} disabled={present} onClick={() => onChange({ [side]: v })}>{label}</button>
          )
        })}
      </div>
      <button className="dclear" disabled={!value[side] && !present} onClick={() => onChange(side === 'end' ? { end: '', current: false } : { start: '' })}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="currentColor" opacity=".7" /><path d="M5.3 5.3l5.4 5.4M10.7 5.3l-5.4 5.4" stroke="#24365D" strokeWidth="1.6" strokeLinecap="round" /></svg>
        Clear Selection
      </button>
      <hr />
      <div className="dset">Settings</div>
      <label><input type="checkbox" checked={value.hideEnd} onChange={() => onChange({ hideEnd: !value.hideEnd })} />Hide End Date</label>
      <label><input type="checkbox" checked={value.hideMonth} onChange={() => onChange({ hideMonth: !value.hideMonth })} />Hide Month</label>
    </div>
  )
}

/** "mm / yyyy - mm / yyyy" fields, each opening a month picker. */
export function DateRange({ value, onChange }: Props) {
  const [open, setOpen] = useState<Side | ''>('')
  // The field that opened the picker: the picker is placed next to it.
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const root = useRef<HTMLSpanElement>(null)

  // Hiding the end date removes its field, so its picker moves to the start date.
  const shown = value.hideEnd && open === 'end' ? 'start' : open

  // Click outside or Escape closes the picker.
  useEffect(() => {
    if (!open) return
    // The picker is rendered outside this element, so a click inside it counts as inside too.
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node
      if (!root.current?.contains(t) && !(t instanceof Element && t.closest('.dpop'))) setOpen('')
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen('') }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const field = (side: Side) => {
    const text = side === 'end' && value.current ? 'Present' : fieldText(value[side], value.hideMonth)
    return (
      <span style={{ position: 'relative', display: 'inline-block' }}>
        <button
          className={`dfield ${text ? '' : 'empty'}`} aria-label={`${side === 'start' ? 'Start' : 'End'} date`}
          aria-haspopup="dialog" aria-expanded={shown === side}
          onClick={(e) => { setAnchor(e.currentTarget); setOpen(shown === side ? '' : side) }}
        >
          {text || (value.hideMonth ? 'yyyy' : 'mm / yyyy')}
        </button>
        {/* Rendered at the top of the studio, so the page frame never clips it and it is not scaled with the page. */}
        {shown === side && anchor && createPortal(
          <Picker key={side} side={side} value={value} onChange={onChange} anchor={anchor} />,
          anchor.closest('.cv-studio') ?? document.body,
        )}
      </span>
    )
  }

  // With the end date hidden, the start picker's settings can bring it back.
  return (
    <span className="np drange" ref={root}>
      {field('start')}
      {!value.hideEnd && <><span aria-hidden="true">-</span>{field('end')}</>}
    </span>
  )
}
