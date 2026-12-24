import type { StageColor } from '../schema'

/** Tailwind classes per colour: a dot, a soft header background and a card accent. */
export const PALETTE: Record<StageColor, { dot: string; head: string; bar: string }> = {
  slate: { dot: 'bg-slate-400', head: 'bg-slate-500/10', bar: 'border-l-slate-400' },
  blue: { dot: 'bg-blue-500', head: 'bg-blue-500/10', bar: 'border-l-blue-500' },
  violet: { dot: 'bg-violet-500', head: 'bg-violet-500/10', bar: 'border-l-violet-500' },
  amber: { dot: 'bg-amber-500', head: 'bg-amber-500/10', bar: 'border-l-amber-500' },
  green: { dot: 'bg-emerald-500', head: 'bg-emerald-500/10', bar: 'border-l-emerald-500' },
  red: { dot: 'bg-red-500', head: 'bg-red-500/10', bar: 'border-l-red-500' },
  pink: { dot: 'bg-pink-500', head: 'bg-pink-500/10', bar: 'border-l-pink-500' },
  teal: { dot: 'bg-teal-500', head: 'bg-teal-500/10', bar: 'border-l-teal-500' },
}
