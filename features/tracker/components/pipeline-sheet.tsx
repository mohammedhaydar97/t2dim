'use client'

import { ArrowDown, ArrowUp, Plus, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { TEMPLATES, newStage, pipelineFromTemplate, uid } from '../model/defaults'
import { PALETTE } from '../model/palette'
import { trackerActions } from '../state/store'
import { STAGE_COLORS, type Pipeline, type Stage } from '../schema'

const select = 'h-8 w-full rounded-lg border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30'

type Props = {
  /** The pipeline being edited, or null to create one. */
  pipeline: Pipeline | null
  /** Whether it can be deleted (not the only pipeline). */
  canDelete: boolean
  onClose: () => void
}

/** Create a custom pipeline or edit one: its name and its stages. */
export function PipelineSheet({ pipeline, canDelete, onClose }: Props) {
  const [name, setName] = useState(pipeline?.name ?? '')
  const [template, setTemplate] = useState('applications')
  const [stages, setStages] = useState<Stage[]>(() => pipeline?.stages ?? pipelineFromTemplate('applications').stages)
  const [confirm, setConfirm] = useState(false)

  const clean = stages.map((s) => ({ ...s, name: s.name.trim() })).filter((s) => s.name)
  const canSave = !!name.trim() && clean.length > 0

  const patch = (id: string, p: Partial<Stage>) => setStages((xs) => xs.map((s) => (s.id === id ? { ...s, ...p } : s)))
  const move = (i: number, d: number) => setStages((xs) => {
    const j = i + d
    if (j < 0 || j >= xs.length) return xs
    const a = xs.slice();[a[i], a[j]] = [a[j], a[i]]
    return a
  })
  const nextColor = (c: Stage['color']) => STAGE_COLORS[(STAGE_COLORS.indexOf(c) + 1) % STAGE_COLORS.length]

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    if (!canSave) return
    if (pipeline) trackerActions.updatePipeline({ ...pipeline, name: name.trim(), stages: clean })
    else trackerActions.addPipeline({ id: uid(), name: name.trim(), stages: clean })
    onClose()
  }

  return (
    <Sheet open onOpenChange={(o) => { if (!o) onClose() }}>
      <SheetContent className="overflow-y-auto sm:max-w-md">
        <form onSubmit={save} className="flex min-h-0 flex-1 flex-col gap-4">
          <SheetHeader>
            <SheetTitle>{pipeline ? 'Edit pipeline' : 'New pipeline'}</SheetTitle>
            <SheetDescription>Each stage becomes a column. Click a colour dot to change it.</SheetDescription>
          </SheetHeader>
          <div className="grid gap-4 px-4">
            <div className="grid gap-1.5">
              <Label htmlFor="pl-name">Name</Label>
              <Input id="pl-name" value={name} onChange={(e) => setName(e.target.value)} autoFocus placeholder="e.g. Freelance gigs" />
            </div>
            {!pipeline && (
              <div className="grid gap-1.5">
                <Label htmlFor="pl-template">Start from</Label>
                <select id="pl-template" className={select} value={template} onChange={(e) => { setTemplate(e.target.value); setStages(pipelineFromTemplate(e.target.value).stages) }}>
                  {TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
            )}
            <div className="grid gap-2">
              <Label>Stages</Label>
              {stages.map((s, i) => (
                <div key={s.id} className="flex items-center gap-1.5">
                  <button
                    type="button" aria-label={`Change colour of ${s.name || 'stage'}`} title="Change colour"
                    onClick={() => patch(s.id, { color: nextColor(s.color) })}
                    className="grid size-8 shrink-0 place-items-center rounded-lg hover:bg-muted"
                  >
                    <span className={cn('size-3.5 rounded-full', PALETTE[s.color].dot)} />
                  </button>
                  <Input value={s.name} onChange={(e) => patch(s.id, { name: e.target.value })} placeholder="Stage name" aria-label={`Stage ${i + 1} name`} />
                  <Button type="button" variant="ghost" size="icon-sm" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp /></Button>
                  <Button type="button" variant="ghost" size="icon-sm" aria-label="Move down" disabled={i === stages.length - 1} onClick={() => move(i, 1)}><ArrowDown /></Button>
                  <Button type="button" variant="ghost" size="icon-sm" aria-label="Remove stage" disabled={stages.length < 2} onClick={() => setStages((xs) => xs.filter((x) => x.id !== s.id))}><X /></Button>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" className="justify-self-start" onClick={() => setStages((xs) => [...xs, newStage('', STAGE_COLORS[xs.length % STAGE_COLORS.length])])}>
                <Plus /> Add stage
              </Button>
              {pipeline && <p className="text-xs text-muted-foreground">Cards in a stage you remove move to the first stage.</p>}
            </div>
          </div>
          <SheetFooter className="mt-auto flex-row justify-between">
            {pipeline && canDelete ? (
              <Button
                type="button" variant="destructive"
                onClick={() => { if (confirm) { trackerActions.removePipeline(pipeline.id); onClose() } else setConfirm(true) }}
              >
                <Trash2 /> {confirm ? 'Click again to delete' : 'Delete pipeline'}
              </Button>
            ) : <span />}
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit" disabled={!canSave}>{pipeline ? 'Save' : 'Create'}</Button>
            </div>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
