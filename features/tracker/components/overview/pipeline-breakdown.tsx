import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { PALETTE } from '../../model/palette'
import type { PipelineStats } from '../../model/stats'

/** How many applications sit in each stage of a pipeline. */
export function PipelineBreakdown({ pipeline }: { pipeline: PipelineStats }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{pipeline.name}</CardTitle>
        <CardDescription>{pipeline.total} {pipeline.total === 1 ? 'application' : 'applications'}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {pipeline.stages.map(({ stage, count }) => (
          <div key={stage.id} className="grid gap-1">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2"><span className={cn('size-2 rounded-full', PALETTE[stage.color].dot)} />{stage.name}</span>
              <span className="tabular-nums text-muted-foreground">{count}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
              <div className={cn('h-full rounded-full', PALETTE[stage.color].dot)} style={{ width: pipeline.total ? `${(count / pipeline.total) * 100}%` : 0 }} />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
