import type { Application, Stage, TrackerState } from '../schema'

const DAY = 86_400_000
export const WEEKS = 8

export type PipelineStats = {
  id: string
  name: string
  total: number
  stages: { stage: Stage; count: number }[]
}

export type TrackerStats = {
  total: number
  /** Applications sent in the last 7 days / 30 days (by the "applied" date). */
  thisWeek: number
  thisMonth: number
  rated: number
  averageRating: number | null
  /** Applications sent per week, oldest first. The last item is the current week (last 7 days). */
  weekly: number[]
  pipelines: PipelineStats[]
  topRated: Application[]
  recent: Application[]
}

/** Whole days between an ISO date (yyyy-mm-dd) and today, or null when the date is empty or invalid. */
function daysAgo(iso: string, now: number): number | null {
  const t = Date.parse(iso)
  return Number.isNaN(t) ? null : Math.floor((now - t) / DAY)
}

export function computeStats(state: TrackerState, now: number): TrackerStats {
  const apps = state.applications
  const weekly = Array.from({ length: WEEKS }, () => 0)
  let thisWeek = 0
  let thisMonth = 0
  for (const a of apps) {
    const d = a.appliedAt ? daysAgo(a.appliedAt, now) : null
    if (d === null || d < 0) continue
    if (d < 7) thisWeek++
    if (d < 30) thisMonth++
    const w = Math.floor(d / 7)
    if (w < WEEKS) weekly[WEEKS - 1 - w]++
  }

  const ratings = apps.filter((a) => a.rating > 0)
  return {
    total: apps.length,
    thisWeek,
    thisMonth,
    rated: ratings.length,
    averageRating: ratings.length ? ratings.reduce((n, a) => n + a.rating, 0) / ratings.length : null,
    weekly,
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
    recent: [...apps].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
  }
}
