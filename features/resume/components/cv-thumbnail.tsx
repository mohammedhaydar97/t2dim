'use client'

import { useEffect, useRef, useState } from 'react'
import { isListSection } from '../model/catalog'
import { hasJobContent, splitLines, splitSkills } from '../model/format'
import { hiddenSections, sectionName, sectionOrder } from '../model/layout'
import { plain } from '../model/richtext'
import type { CvDocument } from '../schema'

const PAGE_W = 794
const PAGE_H = 1123

/** A small picture of the first page, drawn from the CV's own content and section order. */
export function CvThumbnail({ doc }: { doc: CvDocument }) {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.3)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setScale(el.clientWidth / PAGE_W))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const { content: c, layout } = doc
  const off = hiddenSections(doc)
  const sections = sectionOrder(layout).filter((id) => !off[id])

  const lines = (id: string): string[] => {
    if (id === 'profile') return c.summary.trim() ? [plain(c.summary)] : []
    if (id === 'experience' || id === 'volunteering') {
      return (id === 'experience' ? c.exp : c.vol).filter(hasJobContent).slice(0, 3).flatMap((x) => [`${x.role}${x.company ? ' · ' + x.company : ''}`, ...splitLines(plain(x.bullets)).slice(0, 2)])
    }
    if (id === 'education') return c.edu.filter((e) => e.degree || e.school).map((e) => `${e.degree}${e.school ? ' · ' + e.school : ''}`)
    if (id === 'skills') return [splitSkills(plain(c.skills)).join(', ')].filter(Boolean)
    if (id === 'languages') return splitLines(plain(c.langs))
    if (id === 'technical' || id === 'softskills') return [splitLines(plain(c.lists[id] || '')).join('  ·  ')].filter(Boolean)
    if (isListSection(id)) return splitLines(plain(c.lists[id] || '')).slice(0, 4)
    return []
  }

  return (
    <div ref={box} className="relative w-full overflow-hidden rounded-t-xl bg-white" style={{ aspectRatio: `${PAGE_W} / ${PAGE_H}` }} aria-hidden="true">
      <div style={{ width: PAGE_W, height: PAGE_H, transform: `scale(${scale})`, transformOrigin: 'top left', color: '#1d2430', fontFamily: 'system-ui, sans-serif' }}>
        <div style={{ background: '#e5e7eb', padding: '44px 48px 28px', textAlign: 'center' }}>
          <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.1 }}>{c.name || 'Your name'}</div>
          {c.title && <div style={{ fontSize: 20, marginTop: 6 }}>{c.title}</div>}
          <div style={{ fontSize: 14, marginTop: 10, color: '#4b5563' }}>{[c.email, c.phone, c.location].filter(Boolean).join('  ·  ')}</div>
        </div>
        <div style={{ padding: '24px 48px', display: 'flex', flexDirection: 'column', gap: 22 }}>
          {sections.map((id) => {
            const l = lines(id)
            if (!l.length) return null
            return (
              <div key={id}>
                <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: '.12em', textTransform: 'uppercase', borderBottom: '3px solid #1d2430', paddingBottom: 4, marginBottom: 8 }}>{sectionName(layout, id)}</div>
                {l.map((t, i) => (
                  <div key={i} style={{ fontSize: 16, lineHeight: 1.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: i === 0 && (id === 'experience' || id === 'volunteering' || id === 'education') ? 700 : 400 }}>{t}</div>
                ))}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
