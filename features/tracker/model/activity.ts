import type { Activity, ActivityType } from '../schema'

export const TYPE_LABEL: Record<ActivityType, string> = { call: 'Call', email: 'Email', meeting: 'Meeting', other: 'Other' }

export const typeName = (a: Activity) => (a.type === 'other' ? a.customType.trim() || TYPE_LABEL.other : TYPE_LABEL[a.type])

/** "Call: confirm the time", or just the type when there are no details. */
export const activityName = (a: Activity) => [typeName(a), a.title.trim()].filter(Boolean).join(': ')

/** later: more than 3 days away. soon: 1 to 3 days. */
export type DueStatus = 'later' | 'soon' | 'today' | 'overdue'

export const DUE_STYLE: Record<DueStatus, string> = {
  later: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  soon: 'bg-orange-500/15 text-orange-700 dark:text-orange-300',
  today: 'bg-purple-500/15 text-purple-700 dark:text-purple-300',
  overdue: 'bg-red-500/15 text-red-700 dark:text-red-300',
}

/** Calendar days from `now` (in the person's own time zone) to an ISO date. Negative when it has passed. */
export function daysUntil(date: string, now = new Date()) {
  const [y, m, d] = date.split('-').map(Number)
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86_400_000)
}

export function dueStatus(days: number): DueStatus {
  if (days < 0) return 'overdue'
  if (days === 0) return 'today'
  return days <= 3 ? 'soon' : 'later'
}

export function dueLabel(days: number) {
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  if (days === -1) return '1 day overdue'
  return days < 0 ? `${-days} days overdue` : `In ${days} days`
}

/** Activities still to do, the most urgent first. */
export const openActivities = (list: Activity[]) => list.filter((a) => !a.done && a.date).sort((a, b) => a.date.localeCompare(b.date))
