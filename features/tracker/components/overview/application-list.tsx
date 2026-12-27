import { Star } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Application } from '../../schema'

/** A short list of applications: company, role and stars. */
export function ApplicationList({ title, items, empty }: { title: string; items: Application[]; empty: string }) {
  return (
    <Card>
      <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">{empty}</p>
        ) : (
          <ul className="grid gap-3">
            {items.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 text-sm">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{a.company || 'Untitled company'}</span>
                  <span className="block truncate text-xs text-muted-foreground">{a.role || 'No role'}</span>
                </span>
                {a.rating > 0 && (
                  <span className="flex shrink-0 items-center gap-1 text-xs tabular-nums text-muted-foreground">
                    {a.rating}<Star className="size-3.5 fill-amber-400 text-amber-400" aria-label="stars" />
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
