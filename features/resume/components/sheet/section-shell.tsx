'use client'

import { useState, type ReactNode } from 'react'
import type { SectionId } from '../../model/catalog'
import { columnCount, sectionName } from '../../model/layout'
import type { SectionTone } from '../../model/theme'
import { useStudio } from '../../state/studio-context'
import { Field } from '../controls/field'
import { SectionSlot } from './section-add'
import { DownSmall, EyeOffSmall, GripIcon, SwapSmall, UpSmall } from '../controls/icons'

const HL = 'rgba(250,204,21,0.28)'

type Props = {
  id: SectionId
  tone: SectionTone
  /** Position within the column, for the up/down buttons. */
  index: number
  count: number
  headingGap?: number
  children: ReactNode
}

/** A section on the sheet: hover tools, drag handle, editable heading. */
export function SectionShell({ id, tone, index, count, headingGap = 10, children }: Props) {
  const { doc, theme, actions, ui } = useStudio()
  const lit = ui.highlight === id || ui.highlight === 'all'
  const [slot, setSlot] = useState<HTMLElement | null>(null)

  return (
    <section
      className="sec"
      style={{
        transition: 'box-shadow .12s', position: 'relative', ['--hs' as string]: theme.hSize, ['--lh' as string]: theme.lineHeight,
        background: lit ? HL : 'transparent', boxShadow: lit ? `0 0 0 6px ${HL}` : 'none', borderRadius: 4,
      }}
    >
      <div className="np sectool">
        <span
          className="grip" data-swapy-handle title="Drag to move this section"
          // Without this the browser starts selecting text and leaves the cursor in a field. Blur saves what was being typed.
          onMouseDown={(e) => { e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur() }}
        ><GripIcon /></span>
        <button aria-label="Move section up" disabled={index <= 0} onClick={() => actions.moveSection(id, -1)}><UpSmall /></button>
        <button aria-label="Move section down" disabled={index >= count - 1} onClick={() => actions.moveSection(id, 1)}><DownSmall /></button>
        {columnCount(doc) !== 1 && (
          <button aria-label="Move section to the other column" onClick={() => actions.swapColumn(id)}><SwapSmall /></button>
        )}
        <button aria-label="Hide section" title="Hide section" onClick={() => actions.setHidden(id, true)}><EyeOffSmall /></button>
      </div>
      <div className="sechead row" style={{
        display: 'flex', width: theme.hDisp === 'table' ? 'fit-content' : undefined, alignItems: 'center', gap: 12, margin: `0 0 ${headingGap}px`,
        borderBottom: id === 'profile' && !theme.classic ? 'none' : `${theme.hBw} solid ${tone.rule}`, paddingBottom: id === 'profile' && !theme.classic ? 0 : 4,
      }}>
        <Field fmtKey={`h.${id}`}
          as="h2" value={sectionName(doc.layout, id)} onCommit={(name) => actions.renameSection(id, name)}
          style={{
            textDecoration: lit ? 'underline' : 'none', textDecorationColor: '#f59e0b', textDecorationThickness: 3, textUnderlineOffset: 5,
            margin: 0, fontSize: theme.hSize, letterSpacing: theme.hSpace, textTransform: 'uppercase',
            fontWeight: 700, color: tone.head, flex: 'none', maxWidth: '100%',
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
