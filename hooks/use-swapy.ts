'use client'

import { createSwapy, type Swapy } from 'swapy'
import { useEffect, useLayoutEffect, useRef } from 'react'

type Options = {
  /** Dragging is off while false (for example while a search is filtering the list). */
  enabled?: boolean
  /** 'none' drops the settle animation (the fastest drag). Default 'dynamic'. */
  animation?: 'dynamic' | 'spring' | 'none'
  /** True once the container is on the page (it may render after a loading state). */
  ready: boolean
  /** Changes whenever the slots or the items in them change, so Swapy re-reads the DOM. */
  signature: string
  /** Called after a drop with the new slot -> item map (only slots that hold an item). */
  onSwap?: (slotItem: Record<string, string>) => void
  /**
   * For lists where the dropped item moves in between the others instead of swapping with one. Called after a drop
   * in place of `onSwap`; Swapy itself then changes nothing.
   */
  onMove?: (move: { item: string; from: string; to: string }) => void
}

/**
 * Swapy moves items in screen pixels, so inside a page scaled with CSS `zoom` the item would run ahead of the pointer.
 * While it is dragged, the item itself is set back to normal size and its content is scaled instead: it looks the same.
 */
function undoZoom(item: HTMLElement | null) {
  const content = item?.lastElementChild
  if (!item || !(content instanceof HTMLElement) || !item.offsetWidth) return () => {}
  const zoom = item.getBoundingClientRect().width / item.offsetWidth
  if (Math.abs(zoom - 1) < 0.01) return () => {}
  item.style.zoom = String(1 / zoom)
  content.style.zoom = String(zoom)
  return () => { item.style.zoom = ''; content.style.zoom = '' }
}

/**
 * Drag to swap with Swapy. Put `data-swapy-slot` on the places and `data-swapy-item` on what sits in them,
 * inside the element this returns the ref for. React stays in charge of the DOM (manualSwap): after a drop
 * `onSwap` gets the new arrangement and the caller saves it, then renders it.
 */
export function useSwapy<T extends HTMLElement>({ enabled = true, animation = 'dynamic', ready, signature, onSwap, onMove }: Options) {
  const container = useRef<T>(null)
  const swapy = useRef<Swapy | null>(null)
  const handlers = useRef({ onSwap, onMove })

  useEffect(() => { handlers.current = { onSwap, onMove } })

  useEffect(() => {
    const el = container.current
    if (!el || !ready) return
    const s = createSwapy(el, { manualSwap: true, swapMode: 'drop', animation, autoScrollOnDrag: true, enabled })
    let restore = () => {}
    s.onSwapStart((e) => { restore = undoZoom(el.querySelector<HTMLElement>(`[data-swapy-item="${CSS.escape(e.draggingItem)}"]`)) })
    // Swapy clears its own styles over the next two frames; restoring earlier would make the item jump.
    s.onSwapEnd(() => { setTimeout(restore, 60) })
    s.onBeforeSwap((e) => {
      if (!handlers.current.onMove) return true
      requestAnimationFrame(() => handlers.current.onMove?.({ item: e.draggingItem, from: e.fromSlot, to: e.toSlot }))
      return false
    })
    s.onSwap((e) => {
      const map = e.newSlotItemMap.asObject
      // Swapy finishes its own drop animation first; React renders the new arrangement right after.
      requestAnimationFrame(() => handlers.current.onSwap?.(Object.fromEntries(Object.entries(map).filter(([, item]) => item))))
    })
    swapy.current = s
    return () => { s.destroy(); swapy.current = null }
  }, [enabled, animation, ready])

  useLayoutEffect(() => { swapy.current?.update() }, [signature])

  return container
}
