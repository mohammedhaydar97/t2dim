'use client'

import { useState } from 'react'
import { seedProfile } from '../store'
import type { Profile } from '../schema'

/** Loads the saved profile into the browser before anything below reads it (new CVs, the studio, the profile page). */
export function ProfileHydrator({ userId, profile }: { userId: string; profile: Profile }) {
  // Runs once, during the first render, so screens that read the profile while rendering already see it.
  useState(() => { seedProfile(userId, profile); return null })
  return null
}
