'use client'

import { useMemo, useRef, useState, type DragEvent } from 'react'
import type { Column, EntryKey, SectionId } from '../model/catalog'
import type { StudioActions } from './actions'

type Pos = 'before' | 'after'
export type DragState = {
  /** Section being dragged. */
  drag: SectionId | ''
  over: SectionId | ''
  overPos: Pos
  overCol: Column | ''
  /** Entry being dragged, as "key:id". */
  edrag: string
  eover: string
  epos: Pos
}

const IDLE: DragState = { drag: '', over: '', overPos: 'before', overCol: '', edrag: '', eover: '', epos: 'before' }

const halfOf = (e: DragEvent<HTMLElement>): Pos => {
  const r = e.currentTarget.getBoundingClientRect()
  return e.clientY > r.top + r.height / 2 ? 'after' : 'before'
}

/** Drag and drop for sections (sheet + Layout panel) and for entries inside a section. */
export function useDrag(actions: StudioActions) {
  const [state, setState] = useState<DragState>(IDLE)
  // The ref is the source of truth so event handlers never read a stale render.
  const ref = useRef<DragState>(IDLE)

  const api = useMemo(() => {
    const patch = (p: Partial<DragState>) => {
      const cur = ref.current
      if ((Object.keys(p) as (keyof DragState)[]).every((k) => cur[k] === p[k])) return
      ref.current = { ...cur, ...p }
      setState(ref.current)
    }
    const reset = () => { ref.current = IDLE; setState(IDLE) }

    return {
      sectionStart: (id: SectionId) => (e: DragEvent<HTMLElement>) => {
        try {
          e.dataTransfer.effectAllowed = 'move'
          e.dataTransfer.setData('text/plain', id)
          const t = e.target as HTMLElement
          const el = t.closest('section') || t.closest('.bchip')
          if (el) {
            const r = el.getBoundingClientRect()
            e.dataTransfer.setDragImage(el, Math.min(24, r.width / 2), 18)
          }
        } catch { /* some browsers refuse custom drag images */ }
        // Deferred so the drag image is captured before the section fades.
        setTimeout(() => patch({ drag: id }), 0)
      },
      end: reset,
      allow: (e: DragEvent) => e.preventDefault(),
      sectionOver: (id: SectionId, col: Column) => (e: DragEvent<HTMLElement>) => {
        e.preventDefault()
        if (!ref.current.drag) return
        patch({ over: id, overPos: halfOf(e), overCol: col })
      },
      columnOver: (col: Column) => (e: DragEvent<HTMLElement>) => {
        e.preventDefault()
        if (!ref.current.drag) return
        const inSection = !!(e.target as HTMLElement).closest?.('section')
        if (!inSection) patch({ over: '', overCol: col })
      },
      dropTo: (target: Column | 'hidden', beforeId: SectionId | '') => (e: DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        const { drag, overPos } = ref.current
        reset()
        if (drag) actions.dropSection(drag, target, beforeId, overPos === 'after')
      },

      entryStart: (key: EntryKey, id: string) => (e: DragEvent<HTMLElement>) => {
        try {
          e.dataTransfer.effectAllowed = 'move'
          e.dataTransfer.setData('text/plain', 'entry')
          const el = (e.target as HTMLElement).closest('.ent')
          if (el) e.dataTransfer.setDragImage(el, 20, 16)
        } catch { /* ignore */ }
        setTimeout(() => patch({ edrag: `${key}:${id}` }), 0)
      },
      entryOver: (key: EntryKey, id: string) => (e: DragEvent<HTMLElement>) => {
        if (!ref.current.edrag.startsWith(key + ':')) return
        e.preventDefault()
        e.stopPropagation()
        patch({ eover: `${key}:${id}`, epos: halfOf(e) })
      },
      entryDrop: (key: EntryKey, id: string) => (e: DragEvent) => {
        const { edrag, epos } = ref.current
        if (!edrag.startsWith(key + ':')) return
        e.preventDefault()
        e.stopPropagation()
        reset()
        actions.reorderEntry(key, edrag.slice(key.length + 1), id, epos === 'after')
      },
    }
  }, [actions])

  return { state, ...api }
}

export type DragApi = ReturnType<typeof useDrag>
