'use client'

import { Check, ChevronsUpDown, FileText, Search } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import type { ResumeOption } from '../schema'

type Props = {
  id: string
  value: string
  /** Shown for the current value when it is not in `options` (for example the list could not be loaded). */
  fallbackTitle: string
  options: ResumeOption[]
  onChange: (id: string) => void
}

/** A resume chooser with a search box. The list opens in place, so the side panel never clips it. */
export function ResumePicker({ id, value, fallbackTitle, options, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')

  const current = options.find((o) => o.id === value)?.title ?? (value ? fallbackTitle || 'Linked resume' : '')
  const q = query.trim().toLowerCase()
  const shown = options.filter((o) => !q || o.title.toLowerCase().includes(q))

  const pick = (rid: string) => { onChange(rid); setOpen(false); setQuery('') }

  return (
    <div className="grid gap-1.5">
      <button
        id={id} type="button" aria-haspopup="listbox" aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex h-8 w-full items-center gap-2 rounded-lg border border-input bg-transparent px-2.5 text-left text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
      >
        <FileText className="size-4 shrink-0 text-muted-foreground" />
        <span className={cn('flex-1 truncate', !current && 'text-muted-foreground')}>{current || 'Choose a resume'}</span>
        <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
      </button>
      {open && (
        <div className="rounded-lg border bg-popover shadow-sm">
          <div className="flex items-center gap-2 border-b px-2.5">
            <Search className="size-4 shrink-0 text-muted-foreground" />
            <input
              autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search resumes"
              aria-label="Search resumes"
              onKeyDown={(e) => {
                if (e.key === 'Escape') { e.stopPropagation(); setOpen(false) }
                // Enter picks the first match without submitting the whole form.
                if (e.key === 'Enter') { e.preventDefault(); if (shown[0]) pick(shown[0].id) }
              }}
              className="h-9 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
          <ul role="listbox" aria-label="Resumes" className="max-h-52 overflow-y-auto p-1">
            <li>
              <button type="button" role="option" aria-selected={!value} onClick={() => pick('')} className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-muted-foreground hover:bg-muted">
                <span className="flex-1">No resume</span>{!value && <Check className="size-4" />}
              </button>
            </li>
            {shown.map((o) => (
              <li key={o.id}>
                <button type="button" role="option" aria-selected={o.id === value} onClick={() => pick(o.id)} className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted">
                  <span className="flex-1 truncate">{o.title}</span>{o.id === value && <Check className="size-4" />}
                </button>
              </li>
            ))}
            {shown.length === 0 && <li className="px-2 py-3 text-center text-xs text-muted-foreground">{options.length ? 'No resumes match' : 'No resumes to choose from'}</li>}
          </ul>
        </div>
      )}
    </div>
  )
}
