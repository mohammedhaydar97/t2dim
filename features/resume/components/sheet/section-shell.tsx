'use client'

import { useState, type ReactNode } from 'react'
import type { Column, SectionId } from '../../model/catalog'
import { columnCount, sectionName } from '../../model/layout'
import type { SectionTone } from '../../model/theme'
import { useStudio } from '../../state/studio-context'
import { Editable } from '../controls/editable'
import { SectionSlot } from './section-add'
import { DownSmall, EyeOffSmall, GripIcon, SwapSmall, UpSmall } from '../controls/icons'

const HL = 'rgba(250,204,21,0.28)'
const DROP_LINE = '#E2571E'

type Props = {
  id: SectionId
  col: Column
  tone: SectionTone
  /** Position within the column, for the up/down buttons. */
  index: number
  count: number
  headingGap?: number
  children: ReactNode
}

/** A section on the sheet: hover tools, drag handle, editable heading. */
export function SectionShell({ id, col, tone, index, count, headingGap = 10, children }: Props) {
  const { doc, theme, actions, drag, ui } = useStudio()
  const st = drag.state
  const lit = ui.highlight === id || ui.highlight === 'all'
  const dropLine = st.drag && st.over === id && st.drag !== id
    ? (st.overPos === 'after' ? `0 6px 0 0 ${DROP_LINE}` : `0 -6px 0 0 ${DROP_LINE}`)
    : ''
  const shadow = [lit ? `0 0 0 6px ${HL}` : '', dropLine].filter(Boolean).join(',') || 'none'
  const dragging = st.drag === id
  const [slot, setSlot] = useState<HTMLElement | null>(null)

  return (
    <section
      className="sec" onDragOver={drag.sectionOver(id, col)} onDrop={drag.dropTo(col, id)}
      style={{
        opacity: dragging ? 0.35 : 1, transform: dragging ? 'scale(0.97)' : 'none', transformOrigin: 'center top',
        transition: 'opacity .15s,transform .15s,box-shadow .12s', position: 'relative',
        background: lit ? HL : 'transparent', boxShadow: shadow, borderRadius: 4,
      }}
    >
      <div className="np sectool">
        <span className="grip" draggable title="Drag to move this section" onDragStart={drag.sectionStart(id)} onDragEnd={drag.end}><GripIcon /></span>
        <button aria-label="Move section up" disabled={index <= 0} onClick={() => actions.moveSection(id, -1)}><UpSmall /></button>
        <button aria-label="Move section down" disabled={index >= count - 1} onClick={() => actions.moveSection(id, 1)}><DownSmall /></button>
        {columnCount(doc) !== 1 && (
          <button aria-label="Move section to the other column" onClick={() => actions.swapColumn(id)}><SwapSmall /></button>
        )}
        <button aria-label="Hide section" title="Hide section" onClick={() => actions.setHidden(id, true)}><EyeOffSmall /></button>
      </div>
      <div className="sechead" style={{
        display: 'flex', width: theme.hDisp === 'table' ? 'fit-content' : undefined, alignItems: 'center', gap: 12, margin: `0 0 ${headingGap}px`,
        borderBottom: id === 'profile' && !theme.classic ? 'none' : `${theme.hBw} solid ${tone.rule}`, paddingBottom: id === 'profile' && !theme.classic ? 0 : 4,
      }}>
        <Editable
          as="h2" value={sectionName(doc.layout, id)} onCommit={(name) => actions.renameSection(id, name)}
          style={{
            textDecoration: lit ? 'underline' : 'none', textDecorationColor: '#f59e0b', textDecorationThickness: 3, textUnderlineOffset: 5,
            margin: 0, fontSize: theme.hSize, letterSpacing: theme.hSpace, textTransform: 'uppercase',
            fontWeight: 700, color: tone.head,
          }}
        />
        {/* The section's "+ Add" button is placed here. */}
        <span ref={setSlot} style={{ display: 'contents' }} />
      </div>
      <SectionSlot value={slot}>
        {children}
      </SectionSlot>
    </section>
  )
}
