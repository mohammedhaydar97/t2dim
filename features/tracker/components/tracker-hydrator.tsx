'use client'

import { useState } from 'react'
import { seedTracker } from '../state/store'
import type { TrackerState } from '../schema'

/** Loads the saved applications into the browser before the screens below read them. */
export function TrackerHydrator({ userId, state }: { userId: string; state: TrackerState | null }) {
  // Once, during the first render.
  useState(() => { seedTracker(userId, state); return null })
  return null
}
