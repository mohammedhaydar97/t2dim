import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { WEEKS } from '../../model/stats'

/** Applications sent per week for the last 8 weeks. */
export function WeeklyChart({ weekly }: { weekly: number[] }) {
  const max = Math.max(1, ...weekly)
  return (
    <Card>
      <CardHeader>
        <CardTitle>Applications per week</CardTitle>
        <CardDescription>Last {WEEKS} weeks, by the date you applied.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex h-36 items-end gap-2" role="img" aria-label={`Applications per week: ${weekly.join(', ')}`}>
          {weekly.map((n, i) => (
            <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span className="text-xs tabular-nums text-muted-foreground">{n || ''}</span>
              <div className="w-full rounded-t bg-[#E2571E]" style={{ height: `${(n / max) * 100}%`, minHeight: n ? 4 : 2, opacity: n ? 1 : 0.2 }} />
              <span className="text-[10px] text-muted-foreground">{i === WEEKS - 1 ? 'Now' : `-${WEEKS - 1 - i}w`}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
