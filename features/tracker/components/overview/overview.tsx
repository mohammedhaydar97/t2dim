'use client'

import { useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { computeStats } from '../../model/stats'
import { useTracker } from '../../state/store'
import { ApplicationList } from './application-list'
import { PipelineBreakdown } from './pipeline-breakdown'
import { StatTile } from './stat-tile'
import { WeeklyChart } from './weekly-chart'

/** The dashboard home: numbers about your applications. */
export function Overview() {
  const state = useTracker()
  const [now] = useState(() => Date.now())

  if (!state) {
    return (
      <div className="grid gap-4">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}</div>
        <Skeleton className="h-52" />
      </div>
    )
  }

  const s = computeStats(state, now)

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Total applications" value={s.total} />
        <StatTile label="Applied this week" value={s.thisWeek} note="Last 7 days" />
        <StatTile label="Applied this month" value={s.thisMonth} note="Last 30 days" />
        <StatTile
          label="Average rating"
          value={s.averageRating === null ? '–' : s.averageRating.toFixed(1)}
          note={s.rated ? `${s.rated} rated of ${s.total}` : 'No ratings yet'}
        />
      </div>
      <WeeklyChart weekly={s.weekly} />
      <div className="grid gap-4 lg:grid-cols-2">
        {s.pipelines.map((p) => <PipelineBreakdown key={p.id} pipeline={p} />)}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <ApplicationList title="Top rated" items={s.topRated} empty="Rate an application to see it here." />
        <ApplicationList title="Recently added" items={s.recent} empty="Nothing added yet." />
      </div>
    </div>
  )
}
