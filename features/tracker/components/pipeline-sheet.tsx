'use client'

import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { TEMPLATES, pipelineFromTemplate, uid } from '../model/defaults'
import { trackerActions, useTracker } from '../state/store'
import { StageList } from './stage-list'
import { type Pipeline, type Stage } from '../schema'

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

  const counts = new Map<string, number>()
  for (const a of useTracker()?.applications ?? []) counts.set(a.stageId, (counts.get(a.stageId) ?? 0) + 1)

  // A stage left without a name is dropped, unless it holds applications: then it needs a name before saving.
  const clean = stages.map((s) => ({ ...s, name: s.name.trim() })).filter((s) => s.name || counts.has(s.id))
  const canSave = !!name.trim() && clean.length > 0 && clean.every((s) => s.name)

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
            <SheetDescription>Each stage becomes a column. Click a colour square to pick any colour.</SheetDescription>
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
              <StageList value={stages} onChange={setStages} counts={counts} />
              {pipeline && <p className="text-xs text-muted-foreground">A stage with applications can’t be removed. Move or delete them first.</p>}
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
