'use client'

import type { ReactNode } from 'react'
import type { EntryKey } from '../../model/catalog'
import { FILL_FIRST, isBlankEntry } from '../../model/entries'
import { useStudio } from '../../state/studio-context'
import { ArrowDown, ArrowUp, GripIcon, PlusIcon, TrashIcon } from '../controls/icons'

type Props = { listKey: EntryKey; id: string; index: number; count: number; gap: string; children: ReactNode }

/** One experience, volunteering or education entry with its floating tools. */
export function EntryShell({ listKey, id, index, count, gap, children }: Props) {
  const { doc, actions, drag } = useStudio()
  const blocked = doc.content[listKey].some(isBlankEntry)
  const st = drag.state
  const me = `${listKey}:${id}`
  const line = st.edrag && st.eover === me && st.edrag !== st.eover
    ? (st.epos === 'after' ? '0 5px 0 0 #E2571E' : '0 -5px 0 0 #E2571E')
    : 'none'

  return (
    <div
      className="ent" tabIndex={-1} onDragOver={drag.entryOver(listKey, id)} onDrop={drag.entryDrop(listKey, id)}
      style={{
        opacity: st.edrag === me ? 0.35 : 1, boxShadow: line, transition: 'opacity .15s,box-shadow .12s',
        display: 'flex', flexDirection: 'column', gap: 2, marginBottom: gap,
      }}
    >
      {/* mousedown is cancelled so using a tool keeps the entry focused. */}
      <div className="np enttool" onMouseDown={(e) => e.preventDefault()}>
        <span className="grip" draggable title="Drag to move this entry" onDragStart={drag.entryStart(listKey, id)} onDragEnd={drag.end}><GripIcon size={18} /></span>
        <hr />
        <button
          className="plus" aria-label="Add another entry after this one" aria-disabled={blocked} title={blocked ? FILL_FIRST : undefined}
          // These tools keep focus in the field, so blur first to save what was just typed.
          onClick={() => { (document.activeElement as HTMLElement | null)?.blur(); actions.insertEntryAfter(listKey, index) }}
        ><PlusIcon /></button>
        <hr />
        <button aria-label="Move entry up" disabled={index === 0} onClick={() => actions.moveEntry(listKey, index, -1)}><ArrowUp /></button>
        <button aria-label="Move entry down" disabled={index === count - 1} onClick={() => actions.moveEntry(listKey, index, 1)}><ArrowDown /></button>
        <hr />
        <button aria-label="Delete this entry" onClick={() => actions.removeEntry(listKey, index)}><TrashIcon /></button>
      </div>
      {children}
    </div>
  )
}
