'use client'

import { ArrowUpDown, Check, Copy, FileText, Folder, FolderPlus, MoreHorizontal, Pencil, Plus, Tag, Trash2, X } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { folderActions, tagActions, useFolders } from '../folders/store'
import { localActions, useLocalResumes, type LocalResume } from '../library/local'
import type { CvDocument } from '../schema'
import { CvThumbnail } from './cv-thumbnail'

/** A resume that exists on the server (empty until the backend is up). */
export type ServerResume = { id: string; title: string; name: string; updatedAt: number }

type Item = { id: string; title: string; updatedAt: number; doc: CvDocument | null; local: LocalResume | null; name: string }

const ALL = '__all'
const NONE = '__none'
const selectCls = 'h-9 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30'

function editedLabel(at: number) {
  if (!at) return 'Saved on the server'
  const days = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(at).setHours(0, 0, 0, 0)) / 86_400_000)
  if (days <= 0) return 'Edited today'
  if (days === 1) return 'Edited yesterday'
  if (days < 7) return `Edited ${days} days ago`
  return `Edited ${new Date(at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`
}

/** The Resumes page: your resumes as cards, with folders, tags and sorting. */
export function ResumeLibrary({ server }: { server: ServerResume[] }) {
  const router = useRouter()
  const local = useLocalResumes()
  const data = useFolders()
  const [current, setCurrent] = useState(ALL)
  const [tagFilter, setTagFilter] = useState('')
  const [sort, setSort] = useState<'recent' | 'name'>('recent')
  const [addingFolder, setAddingFolder] = useState(false)
  const [renamingFolder, setRenamingFolder] = useState(false)
  const [confirmFolder, setConfirmFolder] = useState(false)
  const [folderName, setFolderName] = useState('')
  const [renaming, setRenaming] = useState<string | null>(null)
  const [renameText, setRenameText] = useState('')
  const [deleting, setDeleting] = useState<string | null>(null)
  const [taggingId, setTaggingId] = useState<string | null>(null)
  const [tagText, setTagText] = useState('')
  const [naming, setNaming] = useState(false)
  const [newName, setNewName] = useState('')
  const [dragId, setDragId] = useState<string | null>(null)
  const [overTab, setOverTab] = useState<string | null>(null)

  const folders = data?.folders ?? []
  const assignments = data?.assignments ?? {}
  const tags = data?.tags ?? {}
  const items: Item[] = [
    ...(local ?? []).map((r) => ({ id: r.id, title: r.title, updatedAt: r.updatedAt, doc: r.doc, local: r, name: r.name })),
    ...server.filter((s) => !(local ?? []).some((r) => r.id === s.id)).map((s) => ({ id: s.id, title: s.title, updatedAt: s.updatedAt, doc: null, local: null, name: s.name })),
  ]

  const folderOf = (id: string) => (folders.some((f) => f.id === assignments[id]) ? assignments[id] : NONE)
  const activeFolder = folders.find((f) => f.id === current)
  const selected = activeFolder ? current : current === NONE ? NONE : ALL
  const count = (k: string) => (k === ALL ? items.length : items.filter((r) => folderOf(r.id) === k).length)
  const allTags = [...new Set(Object.values(tags).flat())].sort()
  const shown = items
    .filter((r) => (selected === ALL || folderOf(r.id) === selected) && (!tagFilter || (tags[r.id] ?? []).includes(tagFilter)))
    .sort((a, b) => (sort === 'name' ? (a.title || '~').localeCompare(b.title || '~') : b.updatedAt - a.updatedAt))

  if (!data || !local) return <Skeleton className="h-40 w-full" />

  // A CV is named here, before it opens in the studio.
  const addNew = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    const id = localActions.create(newName)
    if (activeFolder) folderActions.assign(id, activeFolder.id)
    setNaming(false); setNewName('')
    router.push(`/studio/${id}`)
  }
  const createFolder = (e: React.FormEvent) => {
    e.preventDefault()
    if (!folderName.trim()) return
    setCurrent(folderActions.add(folderName))
    setFolderName(''); setAddingFolder(false)
  }
  const saveFolderName = (e: React.FormEvent) => {
    e.preventDefault()
    if (activeFolder && folderName.trim()) folderActions.rename(activeFolder.id, folderName)
    setRenamingFolder(false); setFolderName('')
  }
  const addTag = (id: string) => {
    if (tagText.trim()) tagActions.set(id, [...(tags[id] ?? []), tagText])
    setTagText(''); setTaggingId(null)
  }

  const pills = [{ id: ALL, name: 'All resumes' }, { id: NONE, name: 'Unfiled' }, ...folders]

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {naming ? (
          <form onSubmit={addNew} className="flex items-center gap-1">
            <Input autoFocus value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Name your resume" aria-label="Resume name" maxLength={60} className="w-56" onKeyDown={(e) => { if (e.key === 'Escape') { setNaming(false); setNewName('') } }} />
            <Button type="submit" disabled={!newName.trim()}>Create</Button>
            <Button type="button" size="icon" variant="ghost" aria-label="Cancel" onClick={() => { setNaming(false); setNewName('') }}><X /></Button>
          </form>
        ) : (
          <Button onClick={() => setNaming(true)}><Plus /> Add new{activeFolder ? ` in ${activeFolder.name}` : ''}</Button>
        )}
        <div role="tablist" aria-label="Folders" className="flex flex-wrap items-center gap-1 rounded-full border bg-muted p-1">
          {pills.map((t) => (
            <button
              key={t.id} role="tab" aria-selected={selected === t.id}
              onClick={() => { setCurrent(t.id); setConfirmFolder(false); setRenamingFolder(false) }}
              onDragOver={(e) => { if (dragId && t.id !== ALL) { e.preventDefault(); setOverTab(t.id) } }}
              onDragLeave={() => setOverTab(null)}
              onDrop={(e) => { e.preventDefault(); if (dragId && t.id !== ALL) folderActions.assign(dragId, t.id === NONE ? '' : t.id); setDragId(null); setOverTab(null) }}
              className={cn(
                'flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1 text-sm font-medium transition',
                selected === t.id ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground',
                overTab === t.id && 'ring-2 ring-primary',
              )}
            >
              {t.id !== ALL && t.id !== NONE && <Folder className="size-3.5" />}
              {t.name}
              <span className="rounded-full bg-muted px-1.5 text-xs">{count(t.id)}</span>
            </button>
          ))}
        </div>

        {addingFolder ? (
          <form onSubmit={createFolder} className="flex items-center gap-1">
            <Input autoFocus value={folderName} onChange={(e) => setFolderName(e.target.value)} placeholder="Folder name" aria-label="New folder name" maxLength={40} className="w-44" onKeyDown={(e) => { if (e.key === 'Escape') { setAddingFolder(false); setFolderName('') } }} />
            <Button type="submit" size="icon" aria-label="Create folder" disabled={!folderName.trim()}><Check /></Button>
            <Button type="button" size="icon" variant="ghost" aria-label="Cancel" onClick={() => { setAddingFolder(false); setFolderName('') }}><X /></Button>
          </form>
        ) : (
          <Button variant="outline" size="sm" onClick={() => { setAddingFolder(true); setRenamingFolder(false); setFolderName('') }}><FolderPlus /> New folder</Button>
        )}

        <div className="ml-auto flex items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs text-muted-foreground"><Tag className="size-3.5" />
            <select className={selectCls} value={tagFilter} onChange={(e) => setTagFilter(e.target.value)} aria-label="Filter by tag">
              <option value="">All tags</option>
              {allTags.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-1.5 text-xs text-muted-foreground"><ArrowUpDown className="size-3.5" />
            <select className={selectCls} value={sort} onChange={(e) => setSort(e.target.value as 'recent' | 'name')} aria-label="Sort resumes">
              <option value="recent">Last edited</option>
              <option value="name">Name (A to Z)</option>
            </select>
          </label>
        </div>
      </div>

      {activeFolder && !addingFolder && (
        <div className="flex flex-wrap items-center gap-2">
          {renamingFolder ? (
            <form onSubmit={saveFolderName} className="flex items-center gap-1">
              <Input autoFocus value={folderName} onChange={(e) => setFolderName(e.target.value)} aria-label="Folder name" maxLength={40} className="w-44" onKeyDown={(e) => { if (e.key === 'Escape') { setRenamingFolder(false); setFolderName('') } }} />
              <Button type="submit" size="icon" aria-label="Save name" disabled={!folderName.trim()}><Check /></Button>
            </form>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => { setRenamingFolder(true); setFolderName(activeFolder.name) }}><Pencil /> Rename folder</Button>
              <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => { if (confirmFolder) { folderActions.remove(activeFolder.id); setCurrent(ALL); setConfirmFolder(false) } else setConfirmFolder(true) }}>
                <Trash2 /> {confirmFolder ? 'Click again to delete folder' : 'Delete folder'}
              </Button>
              {confirmFolder && <span className="text-xs text-muted-foreground">Resumes inside move to Unfiled. None are deleted.</span>}
            </>
          )}
        </div>
      )}

      {shown.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {items.length === 0 ? 'No resumes yet. Press "Add new" to create your first one.' : 'Nothing here. Drag a resume onto a folder, or use the ⋯ menu on a resume.'}
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((r) => {
            const mine = tags[r.id] ?? []
            const href = `/studio/${r.id}`
            return (
              <div
                key={r.id} draggable
                onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', r.id); setDragId(r.id) }}
                onDragEnd={() => { setDragId(null); setOverTab(null) }}
                className={cn('relative overflow-hidden rounded-xl border bg-card shadow-xs transition hover:shadow-md', dragId === r.id && 'opacity-40')}
              >
                <div className="relative">
                  <Link href={href} draggable={false} aria-label={`Open ${r.title || 'unnamed resume'}`}>
                    {r.doc ? <CvThumbnail doc={r.doc} /> : (
                      <div className="grid aspect-[794/1123] place-items-center rounded-t-xl bg-muted"><FileText className="size-10 text-muted-foreground" /></div>
                    )}
                  </Link>
                  <div className="absolute inset-x-2 bottom-2 flex flex-wrap items-center gap-1">
                    {mine.map((t) => (
                      <span key={t} className="flex items-center gap-1 rounded-md bg-background/95 px-2 py-0.5 text-xs font-medium shadow-xs">
                        {t}
                        <button aria-label={`Remove tag ${t}`} className="text-muted-foreground hover:text-foreground" onClick={() => tagActions.set(r.id, mine.filter((x) => x !== t))}><X className="size-3" /></button>
                      </span>
                    ))}
                    {taggingId === r.id ? (
                      <form onSubmit={(e) => { e.preventDefault(); addTag(r.id) }}>
                        <Input autoFocus value={tagText} onChange={(e) => setTagText(e.target.value)} onBlur={() => addTag(r.id)} maxLength={24} placeholder="Tag name" aria-label="New tag" className="h-6 w-28 bg-background px-2 text-xs" onKeyDown={(e) => { if (e.key === 'Escape') { setTagText(''); setTaggingId(null) } }} />
                      </form>
                    ) : (
                      <button onClick={() => { setTaggingId(r.id); setTagText('') }} className="flex items-center gap-1 rounded-md border bg-background/95 px-2 py-0.5 text-xs font-medium shadow-xs hover:bg-background"><Plus className="size-3" /> Add tag</button>
                    )}
                  </div>

                  {renaming === r.id && r.local && (
                    <form
                      className="absolute inset-x-0 bottom-0 grid gap-2 rounded-t-xl border-t bg-popover p-3 shadow-lg"
                      onSubmit={(e) => { e.preventDefault(); if (renameText.trim()) localActions.rename(r.local!, renameText); setRenaming(null) }}
                    >
                      <p className="text-sm font-semibold">Rename</p>
                      <label className="grid gap-1 text-xs text-muted-foreground">Document name
                        <Input autoFocus value={renameText} onChange={(e) => setRenameText(e.target.value)} maxLength={60} className="text-sm text-foreground" onKeyDown={(e) => { if (e.key === 'Escape') setRenaming(null) }} />
                      </label>
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="ghost" size="sm" onClick={() => setRenaming(null)}>Cancel</Button>
                        <Button type="submit" size="sm" disabled={!renameText.trim()}>Save</Button>
                      </div>
                    </form>
                  )}
                  {deleting === r.id && r.local && (
                    <div className="absolute inset-x-0 bottom-0 grid gap-2 rounded-t-xl border-t bg-popover p-3 shadow-lg">
                      <p className="text-sm font-semibold">Delete this resume?</p>
                      <p className="text-xs text-muted-foreground">It is removed from this browser and cannot be undone.</p>
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => setDeleting(null)}>Cancel</Button>
                        <Button variant="destructive" size="sm" onClick={() => { localActions.remove(r.id); folderActions.assign(r.id, ''); tagActions.set(r.id, []); setDeleting(null) }}>Delete</Button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2.5 px-3 py-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><FileText className="size-4" /></span>
                  <div className="min-w-0 flex-1">
                    <p className={cn('truncate text-sm font-semibold', !r.title && 'font-normal text-muted-foreground italic')}>{r.title || 'Untitled CV'}</p>
                    <p className="text-xs text-muted-foreground">
                      {editedLabel(r.updatedAt)}
                      {folderOf(r.id) !== NONE && <> · <Folder className="mb-0.5 inline size-3" /> {folders.find((f) => f.id === folderOf(r.id))?.name}</>}
                    </p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Options for ${r.title || 'unnamed resume'}`} />}><MoreHorizontal /></DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="min-w-44">
                      {r.local && <DropdownMenuItem onClick={() => { setRenaming(r.id); setRenameText(r.title) }}><Pencil /> Rename</DropdownMenuItem>}
                      {r.local && <DropdownMenuItem onClick={() => router.push(`/studio/${localActions.duplicate(r.local!)}`)}><Copy /> Duplicate</DropdownMenuItem>}
                      <p className="px-1.5 pt-1.5 pb-1 text-xs text-muted-foreground">Move to folder</p>
                      <DropdownMenuItem onClick={() => folderActions.assign(r.id, '')}><Check className={cn(folderOf(r.id) !== NONE && 'invisible')} /> Unfiled</DropdownMenuItem>
                      {folders.map((f) => (
                        <DropdownMenuItem key={f.id} onClick={() => folderActions.assign(r.id, f.id)}><Check className={cn(folderOf(r.id) !== f.id && 'invisible')} /> {f.name}</DropdownMenuItem>
                      ))}
                      {folders.length === 0 && <p className="px-1.5 py-1 text-xs text-muted-foreground">Create a folder first.</p>}
                      {r.local && <DropdownMenuItem variant="destructive" onClick={() => setDeleting(r.id)}><Trash2 /> Delete</DropdownMenuItem>}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
