'use client'

import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { DUE_STYLE, TYPE_LABEL, daysUntil, dueLabel, dueStatus } from '../model/activity'
import { uid } from '../model/defaults'
import { ACTIVITY_TYPES, type Activity, type ActivityType } from '../schema'

const select = 'h-8 w-32 shrink-0 rounded-lg border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30'

type Props = { value: Activity[]; onChange: (next: Activity[]) => void }

/** The activities of one application, inside its form. */
export function ActivityFields({ value, onChange }: Props) {
  const set = (id: string, patch: Partial<Activity>) => onChange(value.map((a) => (a.id === id ? { ...a, ...patch } : a)))

  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1.5 text-sm font-medium">Activities</legend>
      {value.map((a) => {
        const days = a.date ? daysUntil(a.date) : null
        return (
          <div key={a.id} className="grid gap-1.5 rounded-lg border p-2">
            <div className="flex gap-2">
              <select aria-label="Activity type" className={select} value={a.type} onChange={(e) => set(a.id, { type: e.target.value as ActivityType })}>
                {ACTIVITY_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABEL[t]}</option>)}
              </select>
              {a.type === 'other' && (
                <Input aria-label="Type name" required maxLength={40} value={a.customType} onChange={(e) => set(a.id, { customType: e.target.value })} placeholder="Type it, e.g. Test" />
              )}
              <Button type="button" variant="ghost" size="icon" className="ml-auto" aria-label="Delete activity" onClick={() => onChange(value.filter((x) => x.id !== a.id))}><Trash2 /></Button>
            </div>
            <Input aria-label="Activity details" maxLength={120} value={a.title} onChange={(e) => set(a.id, { title: e.target.value })} placeholder="Details (optional)" />
            <div className="flex items-center gap-2">
              <Input type="date" aria-label="Activity date" className="w-40" required value={a.date} onChange={(e) => set(a.id, { date: e.target.value })} />
              <label className="flex items-center gap-1.5 text-xs">
                <input type="checkbox" checked={a.done} onChange={(e) => set(a.id, { done: e.target.checked })} /> Done
              </label>
              {days !== null && !a.done && (
                <span className={cn('ml-auto rounded-md px-2 py-0.5 text-xs font-medium', DUE_STYLE[dueStatus(days)])}>{dueLabel(days)}</span>
              )}
            </div>
          </div>
        )
      })}
      <Button type="button" variant="outline" size="sm" className="justify-self-start" onClick={() => onChange([...value, { id: uid(), type: 'call', customType: '', title: '', date: '', done: false }])}>
        <Plus /> Add activity
      </Button>
    </fieldset>
  )
}
