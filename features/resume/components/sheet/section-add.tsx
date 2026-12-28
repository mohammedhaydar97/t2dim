'use client'

import { createContext, use, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { FILL_FIRST } from '../../model/entries'

/** Where a section's "+ Add" button goes: right next to its heading. */
export const SectionSlot = createContext<HTMLElement | null>(null)

type Props = { onClick: () => void; blocked?: boolean; children: ReactNode }

export function SectionAdd({ onClick, blocked, children }: Props) {
  const slot = use(SectionSlot)
  const button = (
    <button className="np addb secadd" aria-disabled={blocked} title={blocked ? FILL_FIRST : undefined} onClick={onClick}>
      <span>{children}</span>
    </button>
  )
  // Until the heading has mounted, keep the button in place so it is never missing.
  return slot ? createPortal(button, slot) : button
}
