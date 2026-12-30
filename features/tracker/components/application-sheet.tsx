'use client'

import { ExternalLink, FileText, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { trackerActions } from '../state/store'
import { ActivityFields } from './activity-fields'
import { ResumePicker } from './resume-picker'
import { StarRating } from './star-rating'
import type { Application, Pipeline, ResumeOption } from '../schema'

const field = 'grid gap-1.5'
const area = 'min-h-40 w-full resize-y rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30'
const select = 'h-8 w-full rounded-lg border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30'

type Props = {
  pipeline: Pipeline
  /** The card being edited, or null to add a new one in `stageId`. */
  app: Application | null
  stageId: string
  resumes: ResumeOption[]
  resumesUnavailable: boolean
  onClose: () => void
}

/** "Beirut, Lebanon" -> city and state (the text after the last comma). A place with no comma is kept as the city. */
const splitPlace = (loc: string) => {
  const i = loc.lastIndexOf(',')
  return i < 0 ? { city: loc.trim(), country: '' } : { city: loc.slice(0, i).trim(), country: loc.slice(i + 1).trim() }
}

const toHref = (u: string) => (/^https?:\/\//i.test(u) ? u : u ? `https://${u}` : '')

/** Add or edit one application. Mounted only while open, so the form starts fresh each time. */
export function ApplicationSheet({ pipeline, app, stageId, resumes, resumesUnavailable, onClose }: Props) {
  const [form, setForm] = useState({
    company: app?.company ?? '', role: app?.role ?? '', ...splitPlace(app?.location ?? ''), salary: app?.salary ?? '',
    url: app?.url ?? '', appliedAt: app?.appliedAt ?? '', notes: app?.notes ?? '', stageId: app?.stageId ?? stageId, resumeId: app?.resumeId ?? '', rating: app?.rating ?? 0,
    activities: app?.activities ?? [],
  })
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))
  const canSave = !!(form.company.trim() || form.role.trim())

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    if (!canSave) return
    // Keep the title with the link, so the card still names the resume if the list can't be loaded.
    const resumeTitle = form.resumeId ? (resumes.find((r) => r.id === form.resumeId)?.title ?? app?.resumeTitle ?? '') : ''
    const { city, country, ...rest } = form
    const location = [city.trim(), country.trim()].filter(Boolean).join(', ')
    const data = { ...rest, location, resumeTitle, company: form.company.trim(), role: form.role.trim() }
    if (app) {
      trackerActions.updateApplication(app.id, data)
      // A different stage puts it at the end of that column.
      if (data.stageId !== app.stageId) trackerActions.moveApplication(app.id, data.stageId)
    } else {
      trackerActions.addApplication({ ...data, pipelineId: pipeline.id })
    }
    onClose()
  }

  return (
    <Sheet open onOpenChange={(o) => { if (!o) onClose() }}>
      <SheetContent className="overflow-y-auto sm:max-w-md">
        <form onSubmit={save} className="flex min-h-0 flex-1 flex-col gap-4">
          <SheetHeader>
            <SheetTitle>{app ? 'Edit application' : 'New application'}</SheetTitle>
            <SheetDescription>{app ? 'Changes are saved when you press Save.' : `Added to the ${pipeline.name} pipeline.`}</SheetDescription>
          </SheetHeader>
          <div className="grid gap-4 px-4">
            <div className={field}><Label htmlFor="ap-company">Company</Label><Input id="ap-company" value={form.company} onChange={set('company')} autoFocus placeholder="Acme Inc." /></div>
            <div className={field}><Label htmlFor="ap-role">Role</Label><Input id="ap-role" value={form.role} onChange={set('role')} placeholder="Product Designer" /></div>
            <div className={field}>
              <Label>Rating</Label>
              <StarRating value={form.rating} onChange={(rating) => setForm((f) => ({ ...f, rating }))} />
            </div>
            <div className={field}>
              <Label htmlFor="ap-stage">Stage</Label>
              <select id="ap-stage" className={select} value={form.stageId} onChange={set('stageId')}>
                {pipeline.stages.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className={field}><Label htmlFor="ap-city">City</Label><Input id="ap-city" value={form.city} onChange={set('city')} placeholder="Beirut" autoComplete="address-level2" /></div>
              <div className={field}><Label htmlFor="ap-country">State</Label><Input id="ap-country" value={form.country} onChange={set('country')} placeholder="Mount Lebanon" autoComplete="address-level1" /></div>
            </div>
            <div className={field}><Label htmlFor="ap-sal">Salary</Label><Input id="ap-sal" value={form.salary} onChange={set('salary')} placeholder="$80k" /></div>
            <div className={field}><Label htmlFor="ap-date">Date applied</Label><Input id="ap-date" type="date" value={form.appliedAt} onChange={set('appliedAt')} /></div>
            <div className={field}>
              <Label htmlFor="ap-url">Job link</Label>
              <div className="flex gap-2">
                <Input id="ap-url" value={form.url} onChange={set('url')} placeholder="company.com/careers/123" />
                {form.url.trim() && (
                  <Button type="button" variant="outline" size="icon" aria-label="Open job link" onClick={() => window.open(toHref(form.url.trim()), '_blank', 'noopener,noreferrer')}>
                    <ExternalLink />
                  </Button>
                )}
              </div>
            </div>
            <div className={field}>
              <Label htmlFor="ap-resume">Resume used</Label>
              <div className="flex gap-2">
                <div className="min-w-0 flex-1">
                  <ResumePicker id="ap-resume" value={form.resumeId} fallbackTitle={app?.resumeTitle ?? ''} options={resumes} onChange={(resumeId) => setForm((f) => ({ ...f, resumeId }))} />
                </div>
                {form.resumeId && (
                  <Button type="button" variant="outline" size="icon" aria-label="Open resume" nativeButton={false} render={<Link href={`/studio/${form.resumeId}`} target="_blank" />}>
                    <FileText />
                  </Button>
                )}
              </div>
              {resumesUnavailable && <p className="text-xs text-muted-foreground">Your resumes could not be loaded right now.</p>}
              {!resumesUnavailable && resumes.length === 0 && (
                <p className="text-xs text-muted-foreground">No saved resumes yet. <Link href="/dashboard/resumes" className="underline">Create one</Link>, then link it here.</p>
              )}
            </div>
            <ActivityFields value={form.activities} onChange={(activities) => setForm((f) => ({ ...f, activities }))} />
            <div className={field}><Label htmlFor="ap-notes">Notes</Label><textarea id="ap-notes" className={area} value={form.notes} onChange={set('notes')} placeholder="Contacts, interview dates, questions to ask..." /></div>
          </div>
          <SheetFooter className="mt-auto flex-row justify-between">
            {app ? (
              <Button type="button" variant="destructive" onClick={() => { trackerActions.removeApplication(app.id); onClose() }}><Trash2 /> Delete</Button>
            ) : <span />}
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit" disabled={!canSave}>Save</Button>
            </div>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
