import { cn } from '@/lib/utils'
import { DUE_STYLE, activityName, daysUntil, dueLabel, dueStatus, openActivities } from '../model/activity'
import type { Activity } from '../schema'

/** The next thing to do on a card, coloured by how close its date is. */
export function ActivityBadge({ activities }: { activities: Activity[] }) {
  const [next, ...more] = openActivities(activities)
  if (!next) return null
  const days = daysUntil(next.date)

  return (
    <p className={cn('flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium', DUE_STYLE[dueStatus(days)])} title={`${activityName(next)} (${next.date})`}>
      <span className="truncate">{activityName(next)}</span>
      <span className="ml-auto shrink-0">{dueLabel(days)}{more.length > 0 && ` · +${more.length}`}</span>
    </p>
  )
}
