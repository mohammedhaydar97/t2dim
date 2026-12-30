'use client'

import { ArrowDown, ArrowUp, GripVertical, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useSwapy } from '@/hooks/use-swapy'
import { newStage } from '../model/defaults'
import { STAGE_COLORS, type Stage } from '../schema'
import { MAIN_COLORS, StageColorChoices } from './stage-color'

type Props = {
  value: Stage[]
  onChange: (next: Stage[]) => void
  /** How many applications each stage holds. A stage with any cannot be removed. */
  counts: Map<string, number>
}

/** The stages of a pipeline, inside its form: drag to reorder, rename, colour, add and remove. */
export function StageList({ value, onChange, counts }: Props) {
  // The stage whose colour choices are showing.
  const [picking, setPicking] = useState('')
  // The stage that was just refused removal, so the reason shows under it.
  const [refused, setRefused] = useState('')
  const whyKept = (id: string) => {
    const n = counts.get(id)
    if (n) return `This stage can’t be deleted because it has ${n === 1 ? '1 application' : `${n} applications`}. Move ${n === 1 ? 'it' : 'them'} to another stage or delete ${n === 1 ? 'it' : 'them'} first.`
    return value.length < 2 ? 'This stage can’t be deleted because a pipeline needs at least one stage.' : ''
  }
  const remove = (id: string) => {
    if (whyKept(id)) return setRefused(id)
    setRefused('')
    onChange(value.filter((x) => x.id !== id))
  }
  const patch = (id: string, p: Partial<Stage>) => onChange(value.map((s) => (s.id === id ? { ...s, ...p } : s)))
  // By id, so a drop that is reported twice changes nothing the second time.
  const moveTo = (id: string, index: number) => {
    const stage = value.find((s) => s.id === id)
    if (!stage || index < 0 || index >= value.length || value[index].id === id) return
    const next = value.filter((s) => s.id !== id)
    next.splice(index, 0, stage)
    onChange(next)
  }

  const listRef = useSwapy<HTMLDivElement>({
    ready: true,
    animation: 'none',
    signature: value.map((s) => s.id).join(','),
    onMove: ({ item, to }) => moveTo(item, Number(to.slice('row:'.length))),
  })

  return (
    <>
      <div ref={listRef} className="grid gap-2">
        {value.map((s, i) => (
          <div key={i} data-swapy-slot={`row:${i}`} className="rounded-lg data-[swapy-highlighted]:bg-primary/10">
            <div key={s.id} data-swapy-item={s.id}>
              <div className="flex items-center gap-1.5">
                <span data-swapy-handle title="Drag to move this stage" className="grid h-8 w-5 shrink-0 cursor-grab touch-none place-items-center text-muted-foreground active:cursor-grabbing">
                  <GripVertical className="size-4" />
                </span>
                <button
                  type="button" aria-label={`Colour of ${s.name || 'stage'}`} title="Pick a colour" aria-expanded={picking === s.id}
                  onClick={() => setPicking(picking === s.id ? '' : s.id)}
                  className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg border border-input"
                >
                  <span className="size-5 rounded" style={{ background: s.color }} />
                </button>
                <Input value={s.name} onChange={(e) => patch(s.id, { name: e.target.value })} placeholder="Stage name" aria-label={`Stage ${i + 1} name`} />
                <Button type="button" variant="ghost" size="icon-sm" aria-label="Move up" disabled={i === 0} onClick={() => moveTo(s.id, i - 1)}><ArrowUp /></Button>
                <Button type="button" variant="ghost" size="icon-sm" aria-label="Move down" disabled={i === value.length - 1} onClick={() => moveTo(s.id, i + 1)}><ArrowDown /></Button>
                <Button type="button" variant="ghost" size="icon-sm" aria-label="Remove stage" onClick={() => remove(s.id)}><X /></Button>
              </div>
              {refused === s.id && whyKept(s.id) && <p role="alert" className="mt-1.5 text-xs text-destructive">{whyKept(s.id)}</p>}
              {picking === s.id && (
                <div className="mt-1.5">
                  <StageColorChoices value={s.color} onPick={(color) => { patch(s.id, { color }); if (MAIN_COLORS.some(([, c]) => c === color)) setPicking('') }} />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      <Button type="button" variant="outline" size="sm" className="justify-self-start" onClick={() => onChange([...value, newStage('', STAGE_COLORS[value.length % STAGE_COLORS.length])])}>
        <Plus /> Add stage
      </Button>
    </>
  )
}
