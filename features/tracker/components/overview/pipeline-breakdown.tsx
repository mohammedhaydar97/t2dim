import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { PipelineStats } from '../../model/stats'

/** How many applications sit in each stage of a pipeline. */
export function PipelineBreakdown({ pipeline }: { pipeline: PipelineStats }) {
  const max = Math.max(1, ...pipeline.stages.map((x) => x.count))

  return (
    <Card>
      <CardHeader>
        <CardTitle>{pipeline.name}</CardTitle>
        <CardDescription>{pipeline.total} {pipeline.total === 1 ? 'application' : 'applications'}</CardDescription>
      </CardHeader>
      <CardContent>
        <div
          className="flex h-52 items-stretch gap-2" role="img"
          aria-label={pipeline.stages.map(({ stage, count }) => `${stage.name}: ${count}`).join(', ')}
        >
          {pipeline.stages.map(({ stage, count }) => (
            <div key={stage.id} title={`${stage.name}: ${count}`} className="flex min-w-0 flex-1 flex-col items-center gap-1">
              <div className="flex w-full flex-1 flex-col items-center justify-end gap-1 border-b">
                <span className="text-xs tabular-nums text-muted-foreground">{count}</span>
                {/* 85% leaves room for the number above the tallest bar. */}
                <div className="w-full max-w-14 rounded-t" style={{ background: stage.color, height: `${(count / max) * 85}%`, minHeight: count ? 4 : 0 }} />
              </div>
              <span className="w-full truncate text-center text-xs text-muted-foreground">{stage.name}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
