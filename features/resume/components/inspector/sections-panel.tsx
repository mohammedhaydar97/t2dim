'use client'

import { ArrowLeftRight, ChevronDown, ChevronUp, EyeOff, GripVertical, Plus } from 'lucide-react'
import { useRef } from 'react'
import { supportsTwoColumns, type Column, type SectionId } from '../../model/catalog'
import { addableSections, columnCount, sectionGroup, sectionName, sectionPlacement, visibleSections } from '../../model/layout'
import type { CvLayout } from '../../schema'
import { useStudio } from '../../state/studio-context'
import { addSlot, endSlot, sectionSlot, useSectionSwapy } from '../../state/use-section-swapy'
import { Group, Segmented, Slider } from '../controls/inputs'

const ORDER_EXPERIENCE = ['profile', 'experience', 'volunteering', 'education', 'technical', 'softskills', 'skills', 'languages', 'social']
const ORDER_EDUCATION = ['profile', 'education', 'experience', 'volunteering', 'technical', 'softskills', 'skills', 'languages', 'social']
const PRESETS: { label: string; desc: string; patch: Partial<CvLayout> }[] = [
  { label: 'Experience first', desc: 'For people with work history', patch: { order: ORDER_EXPERIENCE, place: {}, off: null } },
  { label: 'Education first', desc: 'For students and new graduates', patch: { order: ORDER_EDUCATION, place: {}, off: null } },
]

const GAP_MIN = 16
const GAP_MAX = 120

function SectionRow({ id }: { id: SectionId }) {
  const { doc, off, actions } = useStudio()
  const group = sectionGroup(doc, off, id)
  const i = group.indexOf(id)
  const name = sectionName(doc.layout, id)
  return (
    <div className="sec-row" data-swapy-item={id}>
      <GripVertical size={16} className="sec-grip" aria-hidden="true" />
      <span className="sec-name">{name}</span>
      <span className="sec-acts" data-swapy-no-drag>
        <button type="button" aria-label={`Move ${name} up`} disabled={i <= 0} onClick={() => actions.moveSection(id, -1)}><ChevronUp size={16} /></button>
        <button type="button" aria-label={`Move ${name} down`} disabled={i >= group.length - 1} onClick={() => actions.moveSection(id, 1)}><ChevronDown size={16} /></button>
        {doc.layout.cols !== 1 && (
          <button type="button" aria-label={`Move ${name} to the other column`} onClick={() => actions.swapColumn(id)}><ArrowLeftRight size={15} /></button>
        )}
        <button type="button" aria-label={`Hide ${name}`} onClick={() => actions.setHidden(id, true)}><EyeOff size={15} /></button>
      </span>
    </div>
  )
}

/** A section that is not on the CV: click to add it, or drag it to the place you want. */
function AddChip({ id }: { id: SectionId }) {
  const { doc, actions } = useStudio()
  const downAt = useRef({ x: 0, y: 0 })
  return (
    <button
      type="button" className="add-chip" data-swapy-item={id}
      onPointerDown={(e) => { downAt.current = { x: e.clientX, y: e.clientY } }}
      onClick={(e) => {
        // The browser also sends a click at the end of a drag. A keyboard click has detail 0.
        const moved = Math.hypot(e.clientX - downAt.current.x, e.clientY - downAt.current.y) > 5
        if (e.detail === 0 || !moved) actions.setHidden(id, false)
      }}
    >
      <Plus size={14} aria-hidden="true" />{sectionName(doc.layout, id)}
    </button>
  )
}

/** Which sections are on the CV, in what order and column. */
export function SectionsPanel() {
  const { doc, off, theme, actions } = useStudio()
  const one = columnCount(doc) === 1
  const fixedOne = !supportsTwoColumns(doc.settings.tpl)
  const shown = visibleSections(doc, off)
  const place = sectionPlacement(doc)
  const side = shown.filter((id) => place[id] === 'side')
  const main = shown.filter((id) => place[id] !== 'side')
  // Columns in the order they appear on the page.
  const cols: [Column, SectionId[]][] = one ? [['main', shown]] : theme.bodyDir === 'row-reverse' ? [['side', side], ['main', main]] : [['main', main], ['side', side]]
  const gap = Math.max(GAP_MIN, Math.min(GAP_MAX, Number(doc.layout.gap) || 72))
  const addable = addableSections(doc, off)
  const dragArea = useSectionSwapy(cols.map(([col, ids]) => ({ col, ids })), addable)

  return (
    <>
      <Group title="Columns">
        {fixedOne ? (
          <p className="ig-hint">The Classic template is always one column. Pick Banner or Sidebar in Design for two.</p>
        ) : (
          <Segmented
            label="Number of columns" value={one ? '1' : '2'}
            options={[{ id: '1', label: 'One column' }, { id: '2', label: 'Two columns' }]}
            onChange={(v) => actions.setLayout({ cols: v === '1' ? 1 : 2 })}
          />
        )}
        {!one && (
          <Slider label="Space between columns" value={gap} min={GAP_MIN} max={GAP_MAX} step={4} format={(v) => `${v} px`} onChange={(v) => actions.setLayout({ gap: v }, 'gap')} />
        )}
      </Group>

      <div ref={dragArea} className="sec-drag">
      <Group title="On your CV" hint="Drag a row to reorder it, or use the arrows.">
        {cols.map(([col, ids]) => (
          <div key={col} className="sec-col">
            {!one && <h4 className="sec-col-title">{col === 'main' ? 'Main column' : 'Side column'}</h4>}
            {ids.map((id, i) => <div key={id} className="sec-slot" data-swapy-slot={sectionSlot(col, i)}><SectionRow id={id} /></div>)}
            {ids.length === 0 && <p className="sec-empty sec-slot" data-swapy-slot={endSlot(col)}>Drag a section here</p>}
          </div>
        ))}
      </Group>

      <Group title="Add a section">
        {addable.length ? (
          <div className="add-grid">
            {addable.map((id, i) => <div key={id} className="sec-slot" data-swapy-slot={addSlot(i)}><AddChip id={id} /></div>)}
          </div>
        ) : (
          <p className="ig-hint">Every section is already on your CV.</p>
        )}
      </Group>

      </div>

      <Group title="Quick order">
        <div className="presets">
          {PRESETS.map((p) => (
            <button key={p.label} type="button" className="preset" onClick={() => actions.applyPreset(p.patch)}>
              <strong>{p.label}</strong><small>{p.desc}</small>
            </button>
          ))}
        </div>
      </Group>
    </>
  )
}
