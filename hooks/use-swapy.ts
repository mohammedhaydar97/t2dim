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
  onSwap: (slotItem: Record<string, string>) => void
}

/**
 * Drag to swap with Swapy. Put `data-swapy-slot` on the places and `data-swapy-item` on what sits in them,
 * inside the element this returns the ref for. React stays in charge of the DOM (manualSwap): after a drop
 * `onSwap` gets the new arrangement and the caller saves it, then renders it.
 */
export function useSwapy<T extends HTMLElement>({ enabled = true, animation = 'dynamic', ready, signature, onSwap }: Options) {
  const container = useRef<T>(null)
  const swapy = useRef<Swapy | null>(null)
  const handler = useRef(onSwap)

  useEffect(() => { handler.current = onSwap })

  useEffect(() => {
    const el = container.current
    if (!el || !ready) return
    const s = createSwapy(el, { manualSwap: true, swapMode: 'drop', animation, autoScrollOnDrag: true, enabled })
    s.onSwap((e) => {
      const map = e.newSlotItemMap.asObject
      // Swapy finishes its own drop animation first; React renders the new arrangement right after.
      requestAnimationFrame(() => handler.current(Object.fromEntries(Object.entries(map).filter(([, item]) => item))))
    })
    swapy.current = s
    return () => { s.destroy(); swapy.current = null }
  }, [enabled, animation, ready])

  useLayoutEffect(() => { swapy.current?.update() }, [signature])

  return container
}
