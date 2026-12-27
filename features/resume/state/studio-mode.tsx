'use client'

import { createContext, useContext } from 'react'

/** 'resume' edits a saved CV. 'profile' edits your profile, the CV every new one is copied from. */
export type StudioMode = 'resume' | 'profile'

export const StudioModeContext = createContext<StudioMode>('resume')
export const useStudioMode = () => useContext(StudioModeContext)
