'use client'

import { Building2, CalendarDays, Copy, ExternalLink, FileText, MapPin, StickyNote, Wallet } from 'lucide-react'
import Link from 'next/link'
import { useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { Application, Stage } from '../schema'
import { trackerActions } from '../state/store'
import { ActivityBadge } from './activity-badge'
import { StarRating } from './star-rating'

const hrefOf = (u: string) => (/^https?:\/\//i.test(u) ? u : `https://${u}`)
const hostOf = (u: string) => hrefOf(u).replace(/^https?:\/\/(www\.)?/i, '').split(/[/?#]/)[0]

const shortDate = (iso: string) => (iso ? new Date(iso + 'T00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '')

type Props = {
  app: Application
  stage: Stage
  onOpen: () => void
}

export function ApplicationCard({ app, stage, onOpen }: Props) {
  // Dragging a card with the mouse ends in a click: only a click that did not move opens the card.
  const down = useRef<{ x: number; y: number } | null>(null)
  const meta = [
    app.location && { icon: MapPin, text: app.location },
    app.salary && { icon: Wallet, text: app.salary },
    app.appliedAt && { icon: CalendarDays, text: shortDate(app.appliedAt) },
  ].filter(Boolean) as { icon: typeof MapPin; text: string }[]

  return (
    <Card
      size="sm" role="button" tabIndex={0}
      onPointerDown={(e) => { down.current = { x: e.clientX, y: e.clientY } }}
      onClick={(e) => {
        const d = down.current
        if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 5) return
        onOpen()
      }}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen() } }}
      className={cn(
        'cursor-grab border-l-4 text-left outline-none transition-shadow hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50 active:cursor-grabbing',
      )}
      style={{ borderLeftColor: stage.color }}
    >
      <CardHeader>
        <CardTitle className="flex items-center gap-1.5">
          <Building2 className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate">{app.company || 'Untitled company'}</span>
        </CardTitle>
        <CardAction>
          <Button
            type="button" variant="ghost" size="icon-xs" data-swapy-no-drag aria-label="Duplicate application" title="Duplicate"
            onClick={(e) => { e.stopPropagation(); trackerActions.duplicateApplication(app.id) }}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <Copy />
          </Button>
        </CardAction>
        {app.role && <CardDescription className="truncate">{app.role}</CardDescription>}
        <StarRating size="sm" value={app.rating} onChange={(rating) => trackerActions.updateApplication(app.id, { rating })} className="-ml-0.5" />
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-2 empty:hidden">
      <ActivityBadge activities={app.activities} />
      {app.notes.trim() && (
        <p className="flex items-start gap-1.5 rounded-md bg-muted/60 px-2 py-1.5 text-xs text-muted-foreground" title={app.notes}>
          <StickyNote className="mt-0.5 size-3 shrink-0" />
          <span className="line-clamp-2 whitespace-pre-line">{app.notes.trim()}</span>
        </p>
      )}
      {app.url.trim() && (
        <a
          href={hrefOf(app.url.trim())} target="_blank" rel="noopener noreferrer" draggable={false}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
          className="flex w-fit max-w-full items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-xs font-medium text-foreground hover:bg-muted/70"
          title={`Open the job posting (${app.url.trim()})`}
        >
          <ExternalLink className="size-3 shrink-0" />
          <span className="truncate">{hostOf(app.url.trim())}</span>
        </a>
      )}
      {app.resumeId && (
        <Link
          href={`/studio/${app.resumeId}`}
          draggable={false}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
          className="flex w-fit max-w-full items-center gap-1.5 rounded-md bg-primary/10 px-2 py-1 text-xs font-medium text-primary hover:bg-primary/20"
          title="Open the resume used for this application"
        >
          <FileText className="size-3 shrink-0" />
          <span className="truncate">{app.resumeTitle || 'Resume'}</span>
        </Link>
      )}
      {meta.length > 0 && (
        <ul className="flex flex-col gap-1 text-xs text-muted-foreground">
          {meta.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-1.5"><Icon className="size-3 shrink-0" /><span className="truncate">{text}</span></li>
          ))}
        </ul>
      )}
      </CardContent>
    </Card>
  )
}
