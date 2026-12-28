'use client'

import { useCallback, useRef, useState } from 'react'
import type { CvDocument } from '../schema'

export type Recipe = (doc: CvDocument) => CvDocument
export type Commit = (recipe: Recipe, coalesceKey?: string) => void

/** Slider-driven settings: rapid changes merge into one undo step. */
const COALESCE = /^(gap|spVal|mgVal|fsPx|wsVal|lsVal)$/
const LIMIT = 100

/**
 * Document state with undo/redo. Every change goes through `commit(recipe)`;
 * a recipe that returns the same object is a no-op and adds no history. `onChange` gets every new document.
 */
export function useCvHistory(initial: CvDocument, onChange: (doc: CvDocument) => void) {
  const [doc, setDoc] = useState(initial)
  const [depth, setDepth] = useState({ past: 0, future: 0 })
  const docRef = useRef(initial)
  const hist = useRef({ past: [] as CvDocument[], future: [] as CvDocument[], t: 0, k: '' })

  const apply = useCallback((next: CvDocument) => {
    docRef.current = next
    setDoc(next)
    setDepth({ past: hist.current.past.length, future: hist.current.future.length })
    onChange(next)
  }, [onChange])

  const commit = useCallback<Commit>((recipe, key = '') => {
    const cur = docRef.current
    const next = recipe(cur)
    if (next === cur) return
    const h = hist.current
    const now = Date.now()
    if (!(key && COALESCE.test(key) && h.k === key && now - h.t < 800)) {
      h.past.push(cur)
      if (h.past.length > LIMIT) h.past.shift()
    }
    h.future = []
    h.t = now
    h.k = key
    apply(next)
  }, [apply])

  const undo = useCallback(() => {
    const h = hist.current
    const prev = h.past.pop()
    if (!prev) return
    h.future.push(docRef.current)
    h.k = ''
    apply(prev)
  }, [apply])

  const redo = useCallback(() => {
    const h = hist.current
    const next = h.future.pop()
    if (!next) return
    h.past.push(docRef.current)
    h.k = ''
    apply(next)
  }, [apply])

  const getDoc = useCallback(() => docRef.current, [])

  return { doc, commit, undo, redo, getDoc, canUndo: depth.past > 0, canRedo: depth.future > 0 }
}
