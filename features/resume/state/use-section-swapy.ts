'use client'

import { useSwapy } from '@/hooks/use-swapy'
import type { Column, EntryKey, SectionId } from '../model/catalog'
import { useStudio } from './studio-context'

/** Slot names: a section's place in a column, the free space under a column, and a place in the "Add a section" list. */
export const sectionSlot = (col: Column, index: number) => `${col}:${index}`
export const endSlot = (col: Column) => `${col}:end`
export const addSlot = (index: number) => `add:${index}`
/** An entry (one job or school) and its place inside its section. */
export const entrySlot = (key: EntryKey, index: number) => `entry:${key}:${index}`
export const entryItem = (key: EntryKey, id: string) => `entry:${key}:${id}`

/**
 * Drag sections with Swapy, on the CV page and in the Sections panel. A section moves to where it is dropped and the
 * others make room. Entries inside a section can be dragged the same way, within their own list. Dropping it on the "Add a section" list takes it off the CV.
 */
export function useSectionSwapy(columns: { col: Column; ids: SectionId[] }[], addable: SectionId[] = []) {
  const { doc, actions } = useStudio()
  const entries = (['exp', 'vol', 'edu'] as const).map((key) => doc.content[key].map((x) => x.id).join(',')).join('|')
  return useSwapy<HTMLDivElement>({
    ready: true,
    animation: 'none',
    signature: `${columns.map((c) => `${c.col}=${c.ids.join(',')}`).join('|')}|${addable.join(',')}|${entries}`,
    onMove: (move) => {
      // An entry's place lies inside a section's place, so a drop can report both: only the matching kind counts.
      const isEntry = move.item.startsWith('entry:')
      if (isEntry !== move.to.startsWith('entry:')) return
      if (isEntry) {
        const [, key, to] = move.to.split(':')
        const [, fromKey, from] = move.from.split(':')
        if (key !== fromKey) return
        const list = doc.content[key as EntryKey]
        const target = list[Number(to)]
        if (target) actions.reorderEntry(key as EntryKey, move.item.slice(`entry:${key}:`.length), target.id, Number(from) < Number(to))
        return
      }
      const id = move.item as SectionId
      const [fromZone, fromPos] = move.from.split(':')
      const [zone, pos] = move.to.split(':')
      if (zone === 'add') {
        if (fromZone !== 'add') actions.setHidden(id, true)
        return
      }
      const ids = columns.find((c) => c.col === zone)?.ids ?? []
      // Moving down a column: the section lands after the one it is dropped on, so it takes exactly that place.
      const after = fromZone === zone && Number(fromPos) < Number(pos)
      actions.dropSection(id, zone as Column, pos === 'end' ? '' : ids[Number(pos)] ?? '', after)
    },
  })
}
