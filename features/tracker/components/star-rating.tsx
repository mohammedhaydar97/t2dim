'use client'

import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

export const MAX_STARS = 5

type Props = {
  value: number
  onChange?: (v: number) => void
  size?: 'sm' | 'md'
  className?: string
}

/** Five stars. Clicking the star that is already the rating clears it. Read-only without onChange. */
export function StarRating({ value, onChange, size = 'md', className }: Props) {
  const dim = size === 'sm' ? 'size-3.5' : 'size-5'
  const stars = Array.from({ length: MAX_STARS }, (_, i) => i + 1)

  if (!onChange) {
    return (
      <span className={cn('inline-flex items-center gap-0.5', className)} role="img" aria-label={`${value} of ${MAX_STARS} stars`}>
        {stars.map((n) => <Star key={n} className={cn(dim, n <= value ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/40')} />)}
      </span>
    )
  }

  return (
    <span
      role="radiogroup" aria-label="Rating" className={cn('inline-flex items-center gap-0.5', className)}
      // Dragging starts from the card, so a click on the stars must not reach it.
      onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}
    >
      {stars.map((n) => (
        <button
          key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} ${n === 1 ? 'star' : 'stars'}`}
          title={value === n ? 'Clear rating' : `${n} ${n === 1 ? 'star' : 'stars'}`}
          onClick={() => onChange(value === n ? 0 : n)}
          className="cursor-pointer rounded p-0.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Star className={cn(dim, 'transition-colors', n <= value ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/40 hover:text-amber-400')} />
        </button>
      ))}
    </span>
  )
}
