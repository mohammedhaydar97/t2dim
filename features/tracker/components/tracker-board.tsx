'use client'

import { GripVertical, Pencil, Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { useSwapy } from '@/hooks/use-swapy'
import { cn } from '@/lib/utils'
import { dropOnBoard, stageItem, stageSlot } from '../model/board-drag'
import { trackerActions, useTracker } from '../state/store'
import { ApplicationCard } from './application-card'
import { ApplicationSheet } from './application-sheet'
import { PipelineSheet } from './pipeline-sheet'
import type { ResumeOption } from '../schema'

type CardEdit = { id: string | null; stageId: string }

/** The applications pipeline: one column per stage, cards you can drag between them. */
export function TrackerBoard({ resumes, resumesUnavailable }: { resumes: ResumeOption[]; resumesUnavailable: boolean }) {
  const state = useTracker()
  const [query, setQuery] = useState('')
  const [card, setCard] = useState<CardEdit | null>(null)
  const [pipelineForm, setPipelineForm] = useState<'new' | 'edit' | null>(null)

  const pipeline = state ? state.pipelines.find((p) => p.id === state.activePipelineId) ?? state.pipelines[0] : null
  const q = query.trim().toLowerCase()
  const apps = state && pipeline ? state.applications.filter((a) => a.pipelineId === pipeline.id) : []
  const matches = (a: (typeof apps)[number]) => !q || [a.company, a.role, a.location, a.notes].some((t) => t.toLowerCase().includes(q))
  // Best rated first. The sort is stable, so cards with the same rating keep the order they were dragged into.
  const columns = (pipeline?.stages ?? []).map((stage) => ({
    stage,
    cards: apps.filter((a) => a.stageId === stage.id && matches(a)).sort((a, b) => b.rating - a.rating),
  }))

  // Cards and whole stages are dragged with the same Swapy instance. Dragging is off while a search hides some cards.
  const boardRef = useSwapy<HTMLDivElement>({
    enabled: !q,
    ready: !!state,
    animation: 'none',
    signature: columns.map((c) => c.stage.id + ':' + c.cards.map((a) => a.id).join(',')).join('|'),
    onMove: (move) => {
      if (!pipeline) return
      const next = dropOnBoard(move, columns.map((c) => ({ id: c.stage.id, cards: c.cards.map((a) => a.id) })))
      if (next?.order) {
        const stages = next.order.flatMap((id) => pipeline.stages.find((s) => s.id === id) ?? [])
        trackerActions.updatePipeline({ ...pipeline, stages })
      }
      if (next?.cards) trackerActions.arrange(next.cards)
    },
  })

  if (!state || !pipeline) {
    return (
      <div className="grid gap-4">
        <Skeleton className="h-9 w-72" />
        <div className="flex gap-4"><Skeleton className="h-64 w-72" /><Skeleton className="h-64 w-72" /><Skeleton className="h-64 w-72" /></div>
      </div>
    )
  }

  const editing = card?.id ? apps.find((a) => a.id === card.id) ?? null : null

  // Fills the space under the header, so the horizontal scrollbar sits at the bottom of the screen.
  return (
    <div className="flex h-[calc(100svh-6.5rem)] min-h-96 flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-2 text-2xl font-semibold">Applications</h1>
        <div role="tablist" aria-label="Switch pipeline" onKeyDown={(e) => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
          const i = state.pipelines.findIndex((p) => p.id === pipeline.id)
          const n = state.pipelines[(i + (e.key === 'ArrowRight' ? 1 : -1) + state.pipelines.length) % state.pipelines.length]
          trackerActions.setActive(n.id)
        }} className="flex max-w-full flex-wrap items-center gap-1 rounded-lg border bg-muted p-1">
          {state.pipelines.map((p) => {
            const active = p.id === pipeline.id
            const count = state.applications.filter((a) => a.pipelineId === p.id).length
            return (
              <button
                key={p.id} role="tab" aria-selected={active} title={`Switch to ${p.name}`}
                onClick={() => trackerActions.setActive(p.id)}
                className={cn(
                  'flex cursor-pointer items-center gap-2 rounded-md px-3 py-1 text-sm font-medium transition',
                  active ? 'bg-primary text-primary-foreground shadow-xs' : 'text-muted-foreground hover:bg-background hover:text-foreground',
                )}
              >
                {p.name}
                <span className={cn('rounded-full px-1.5 text-xs', active ? 'bg-primary-foreground/20' : 'bg-background')}>{count}</span>
              </button>
            )
          })}
        </div>
        <Button size="sm" onClick={() => setCard({ id: null, stageId: pipeline.stages[0].id })}><Plus /> Add application</Button>
        <Button variant="outline" size="sm" onClick={() => setPipelineForm('new')}><Plus /> New pipeline</Button>
        <Button variant="ghost" size="sm" onClick={() => setPipelineForm('edit')}><Pencil /> Edit pipeline</Button>
        <div className="relative ml-auto w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search applications" aria-label="Search applications" className="pl-8" />
        </div>
      </div>

      <div ref={boardRef} className="flex min-h-0 flex-1 items-stretch gap-4 overflow-auto pb-2">
        {columns.map(({ stage, cards }, column) => (
          // A stage sits in a numbered place, like a card does, so it can be dragged to another one.
          <div key={column} data-swapy-slot={stageSlot(column)} className="flex w-72 shrink-0 rounded-xl data-[swapy-highlighted]:bg-primary/10">
          <div key={stage.id} data-swapy-item={stageItem(stage.id)} className="flex min-w-0 flex-1">
          <section aria-label={stage.name} className="flex min-h-full min-w-0 flex-1 flex-col rounded-xl border bg-muted/40">
            <header data-swapy-handle title="Drag to move this stage" className="flex cursor-grab touch-none items-center gap-2 rounded-t-xl px-3 py-2.5 select-none active:cursor-grabbing" style={{ background: `${stage.color}1a` }}>
              <GripVertical className="-ml-1 size-4 text-muted-foreground" />
              <span className="size-2.5 rounded-full" style={{ background: stage.color }} />
              <h2 className="text-sm font-semibold">{stage.name}</h2>
              <span className="rounded-full bg-background px-2 text-xs text-muted-foreground">{cards.length}</span>
              <Button data-swapy-no-drag variant="ghost" size="icon-sm" className="ml-auto" aria-label={`Add application to ${stage.name}`} onClick={() => setCard({ id: null, stageId: stage.id })}>
                <Plus />
              </Button>
            </header>
            <div className="flex min-h-16 flex-1 flex-col gap-2 p-2">
              {cards.map((a, i) => (
                <div key={`${stage.id}:${i}`} data-swapy-slot={`${stage.id}:${i}`}>
                  <div key={a.id} data-swapy-item={a.id}>
                    <ApplicationCard app={a} stage={stage} onOpen={() => setCard({ id: a.id, stageId: a.stageId })} />
                  </div>
                </div>
              ))}
              {/* The slot after the last card. Swapy slots must hold only cards, so in an empty stage the slot itself is the
                  dashed drop box and its label floats over it without catching the pointer. */}
              <div className="relative flex flex-1 flex-col">
                <div
                  key={`${stage.id}:${cards.length}`} data-swapy-slot={`${stage.id}:${cards.length}`}
                  className={cn(
                    'flex-1 rounded-lg transition-colors data-[swapy-highlighted]:bg-primary/10',
                    cards.length === 0 ? 'min-h-24 border border-dashed' : 'min-h-10',
                  )}
                />
                {cards.length === 0 && (
                  <span className="pointer-events-none absolute inset-0 grid place-items-center px-3 text-center text-xs text-muted-foreground">
                    {q ? 'No matches' : 'Drag a card here, or use +'}
                  </span>
                )}
              </div>
            </div>
          </section>
          </div>
          </div>
        ))}
      </div>

      {card && (card.id === null || editing) && (
        <ApplicationSheet
          key={card.id ?? 'new-' + card.stageId} pipeline={pipeline} app={editing} stageId={card.stageId}
          resumes={resumes} resumesUnavailable={resumesUnavailable} onClose={() => setCard(null)}
        />
      )}
      {pipelineForm && (
        <PipelineSheet
          key={pipelineForm === 'edit' ? pipeline.id : 'new'}
          pipeline={pipelineForm === 'edit' ? pipeline : null}
          canDelete={state.pipelines.length > 1}
          onClose={() => setPipelineForm(null)}
        />
      )}
    </div>
  )
}
