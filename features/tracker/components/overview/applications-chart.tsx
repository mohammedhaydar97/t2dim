'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { PERIODS, type Period, type Series } from '../../model/stats'

const RANGE: Record<Period, string> = { day: 'Last 3 months', month: 'Last 12 months', year: 'From 2026' }
const LABEL: Record<Period, string> = { day: 'Day', month: 'Month', year: 'Year' }

/** Applications sent, counted by day, month or year. */
export function ApplicationsChart({ series }: { series: Series }) {
  const [period, setPeriod] = useState<Period>('day')
  const points = series[period]
  const dense = period === 'day'
  const max = Math.max(1, ...points.map((p) => p.count))

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <CardTitle>Applications by {period}</CardTitle>
          <CardDescription>{RANGE[period]}, by the date you applied.</CardDescription>
        </div>
        <div role="group" aria-label="Count applications by" className="flex gap-1">
          {PERIODS.map((p) => (
            <Button key={p} size="sm" variant={p === period ? 'default' : 'outline'} aria-pressed={p === period} onClick={() => setPeriod(p)}>
              {LABEL[p]}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn('flex h-36 items-end', dense ? 'gap-px' : 'gap-2')} role="img" aria-label={points.map((p) => `${p.label}: ${p.count}`).join(', ')}>
          {points.map((p) => (
            <div key={p.label} title={`${p.label}: ${p.count}`} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
              <span className="text-xs tabular-nums text-muted-foreground">{p.count || ''}</span>
              <div className="w-full rounded-t bg-[#E2571E]" style={{ height: `${(p.count / max) * 100}%`, minHeight: p.count ? 4 : 2, opacity: p.count ? 1 : 0.2 }} />
              {/* Three months of days are too many to name each one: the 1st and 15th of each month are. */}
              <span className="h-4 text-[10px] whitespace-nowrap text-muted-foreground">{!dense || /^(1|15) /.test(p.label) ? p.label : ''}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
