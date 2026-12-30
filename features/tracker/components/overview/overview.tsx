'use client'

import { useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { computeStats } from '../../model/stats'
import { useTracker } from '../../state/store'
import { ApplicationList } from './application-list'
import { PipelineBreakdown } from './pipeline-breakdown'
import { StatTile } from './stat-tile'
import { ApplicationsChart } from './applications-chart'

/** The dashboard home: numbers about your applications and CVs. */
export function Overview({ resumeCount }: { resumeCount: number }) {
  const state = useTracker()
  const [now] = useState(() => Date.now())

  if (!state) {
    return (
      <div className="grid gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-28" />)}</div>
        <Skeleton className="h-52" />
      </div>
    )
  }

  const s = computeStats(state, now)

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile label="Total applications" value={s.total} />
        <StatTile label="Applied this month" value={s.thisMonth} note="Last 30 days" />
        <StatTile label="CVs created" value={resumeCount} note="Saved in Resumes" />
      </div>
      <ApplicationsChart series={s.series} />
      <div className="grid gap-4 lg:grid-cols-2">
        {s.pipelines.map((p) => <PipelineBreakdown key={p.id} pipeline={p} />)}
      </div>
      <ApplicationList title="Top rated" items={s.topRated} empty="Rate an application to see it here." />
    </div>
  )
}
