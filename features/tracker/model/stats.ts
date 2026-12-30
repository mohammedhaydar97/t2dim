import type { Application, Stage, TrackerState } from '../schema'

const DAY = 86_400_000
/** How far back the day view goes. */
const DAY_VIEW_MONTHS = 3
const MONTHS = 12
/** The year view starts here and gains a bar with each new year. */
const FIRST_YEAR = 2026

export const PERIODS = ['day', 'month', 'year'] as const
export type Period = (typeof PERIODS)[number]
/** Applications sent on each day, month or year, oldest first. The last one is the current one. */
export type Series = Record<Period, { label: string; count: number }[]>

export type PipelineStats = {
  id: string
  name: string
  total: number
  stages: { stage: Stage; count: number }[]
}

export type TrackerStats = {
  total: number
  /** Applications sent in the last 30 days (by the "applied" date). */
  thisMonth: number
  series: Series
  pipelines: PipelineStats[]
  topRated: Application[]
}

/** Whole days between an ISO date (yyyy-mm-dd) and today, or null when the date is empty or invalid. */
function daysAgo(iso: string, now: number): number | null {
  const t = Date.parse(iso)
  return Number.isNaN(t) ? null : Math.floor((now - t) / DAY)
}

/** Counts by day, calendar month and calendar year, from the "applied" dates (yyyy-mm-dd). */
function calendarSeries(apps: Application[], now: number) {
  const today = new Date(now)
  const countStarting = (prefix: string) => apps.filter((a) => a.appliedAt.startsWith(prefix)).length
  const first = new Date(today.getFullYear(), today.getMonth() - DAY_VIEW_MONTHS, today.getDate() + 1)
  // Rounded, because a day with a clock change is not exactly 24 hours.
  const days = Math.round((new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime() - first.getTime()) / DAY) + 1
  const day = Array.from({ length: days }, (_, i) => {
    const d = new Date(first.getFullYear(), first.getMonth(), first.getDate() + i)
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    return { label: `${d.getDate()} ${d.toLocaleDateString('en-US', { month: 'short' })}`, count: countStarting(iso) }
  })
  const month = Array.from({ length: MONTHS }, (_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth() - (MONTHS - 1 - i), 1)
    const label = d.toLocaleDateString('en-US', { month: 'short' })
    return { label, count: countStarting(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`) }
  })
  const year = Array.from({ length: Math.max(1, today.getFullYear() - FIRST_YEAR + 1) }, (_, i) => {
    const y = String(FIRST_YEAR + i)
    return { label: y, count: countStarting(`${y}-`) }
  })
  return { day, month, year }
}

export function computeStats(state: TrackerState, now: number): TrackerStats {
  const apps = state.applications
  let thisMonth = 0
  const series = calendarSeries(apps, now)
  for (const a of apps) {
    const d = a.appliedAt ? daysAgo(a.appliedAt, now) : null
    if (d === null || d < 0) continue
    if (d < 30) thisMonth++
  }

  const ratings = apps.filter((a) => a.rating > 0)
  return {
    total: apps.length,
    thisMonth,
    series,
    pipelines: state.pipelines.map((p) => {
      const mine = apps.filter((a) => a.pipelineId === p.id)
      return {
        id: p.id,
        name: p.name,
        total: mine.length,
        stages: p.stages.map((stage) => ({ stage, count: mine.filter((a) => a.stageId === stage.id).length })),
      }
    }),
    topRated: [...ratings].sort((a, b) => b.rating - a.rating).slice(0, 5),
  }
}
