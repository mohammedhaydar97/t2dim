'use client'

import type { ReactNode } from 'react'
import type { EntryKey } from '../../model/catalog'
import { FILL_FIRST, isBlankEntry } from '../../model/entries'
import { useStudio } from '../../state/studio-context'
import { entryItem, entrySlot } from '../../state/use-section-swapy'
import { ArrowDown, ArrowUp, GripIcon, PlusIcon, TrashIcon } from '../controls/icons'

type Props = { listKey: EntryKey; id: string; index: number; count: number; gap: string; children: ReactNode }

/** One experience, volunteering or education entry with its floating tools. */
export function EntryShell({ listKey, id, index, count, gap, children }: Props) {
  const { doc, actions } = useStudio()
  const blocked = doc.content[listKey].some(isBlankEntry)

  return (
    <div className="ent-slot" data-swapy-slot={entrySlot(listKey, index)}><div data-swapy-item={entryItem(listKey, id)}>
    <div
      className="ent" tabIndex={-1}
      style={{
        display: 'flex', flexDirection: 'column', gap: 2, marginBottom: gap,
      }}
    >
      {/* mousedown is cancelled so using a tool keeps the entry focused. */}
      <div className="np enttool" onMouseDown={(e) => e.preventDefault()}>
        <span className="grip" data-swapy-handle title="Drag to move this entry"><GripIcon size={18} /></span>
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
    </div></div>
  )
}
