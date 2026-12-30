'use client'

import { Check } from 'lucide-react'

export const MAIN_COLORS = [
  ['Red', '#ef4444'], ['Orange', '#f97316'], ['Yellow', '#eab308'], ['Green', '#22c55e'], ['Teal', '#14b8a6'], ['Blue', '#3b82f6'],
  ['Indigo', '#6366f1'], ['Purple', '#8b5cf6'], ['Pink', '#ec4899'], ['Brown', '#92400e'], ['Grey', '#94a3b8'], ['Black', '#111827'],
] as const

type Props = { value: string; onPick: (color: string) => void }

/** The main colours to click, and a last square for any other colour. */
export function StageColorChoices({ value, onPick }: Props) {
  return (
    <div role="group" aria-label="Stage colour" className="flex flex-wrap items-center gap-1.5 rounded-lg border p-2">
      {MAIN_COLORS.map(([name, color]) => (
        <button
          key={color} type="button" aria-label={name} title={name} aria-pressed={value === color} onClick={() => onPick(color)}
          className="grid size-7 cursor-pointer place-items-center rounded-md border border-white/20 text-white outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          style={{ background: color }}
        >
          {value === color && <Check className="size-4" />}
        </button>
      ))}
      <label className="ml-1 flex items-center gap-1.5 text-xs text-muted-foreground">
        Other
        <input type="color" value={value} onChange={(e) => onPick(e.target.value)} className="size-7 cursor-pointer rounded-md border border-input bg-transparent p-0.5" />
      </label>
    </div>
  )
}
