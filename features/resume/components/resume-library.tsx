'use client'

import { ArrowUpDown, Check, Copy, FileText, Folder, FolderPlus, MoreHorizontal, Pencil, Plus, Tag, Trash2, X } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { NameDialog } from '@/components/name-dialog'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { useSwapy } from '@/hooks/use-swapy'
import { cn } from '@/lib/utils'
import { createResume, deleteResume, duplicateResume, renameResume } from '../actions'
import { folderActions, hydrateFolders, tagActions, useFolders, type FolderState } from '../folders/store'
import { readProfile } from '@/features/profile/store'
import { newCvFromProfile } from '../model/profile'
import type { CvDocument } from '../schema'
import { putLiveDoc, useLiveDocs } from '../state/live-docs'
import { CvThumbnail } from './cv-thumbnail'
import { FolderCard } from './folder-card'

/** A saved resume, with its whole document for the thumbnail. */
export type ServerResume = { id: string; title: string; name: string; updatedAt: number; doc: CvDocument }

type Item = ServerResume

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
export function ResumeLibrary({ resumes, folders: initialFolders, assignments: initialAssignments, tags: initialTags }: { resumes: ServerResume[] } & { folders: FolderState['folders']; assignments: FolderState['assignments']; tags: FolderState['tags'] }) {
  const router = useRouter()
  const data = useFolders()
  const live = useLiveDocs()
  const [saved, setItems] = useState<Item[]>(resumes)
  // This page can stay alive while the studio is open: take the new list whenever the server sends one.
  const [lastSent, setLastSent] = useState(resumes)
  if (lastSent !== resumes) { setLastSent(resumes); setItems(resumes) }
  // Edits made in this tab show at once, even while they are still being saved.
  const items = saved.map((r): Item => {
    const edit = live?.[r.id]
    return edit && edit.at > r.updatedAt ? { ...r, title: edit.doc.title || r.title, name: edit.doc.content.name, updatedAt: edit.at, doc: edit.doc } : r
  })
  useEffect(() => { hydrateFolders({ folders: initialFolders, assignments: initialAssignments, tags: initialTags }) }, [initialFolders, initialAssignments, initialTags])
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
  const [tick, setTick] = useState(0)

  const folders = data?.folders ?? []
  const assignments = data?.assignments ?? {}
  const tags = data?.tags ?? {}
  const folderOf = (id: string) => (folders.some((f) => f.id === assignments[id]) ? assignments[id] : NONE)
  const activeFolder = folders.find((f) => f.id === current)
  const selected = activeFolder ? current : ALL
  const count = (k: string) => (k === ALL ? items.filter((r) => folderOf(r.id) === NONE).length : items.filter((r) => folderOf(r.id) === k).length)
  const allTags = [...new Set(Object.values(tags).flat())].sort()
  const shown = items
    .filter((r) => (selected === ALL ? folderOf(r.id) === NONE : folderOf(r.id) === selected) && (!tagFilter || (tags[r.id] ?? []).includes(tagFilter)))
    .sort((a, b) => (sort === 'name' ? (a.title || '~').localeCompare(b.title || '~') : b.updatedAt - a.updatedAt))

  // Resumes sit in numbered slots. Every folder card (and the "Resumes" tab) is an empty slot a resume can be dropped on.
  // Dropping on a folder moves the resume into it; dropping on "Resumes" takes it out. Dropping on another resume changes nothing.
  const rootRef = useSwapy<HTMLDivElement>({
    ready: !!data,
    signature: `${selected}|${shown.map((r) => r.id).join(',')}|${folders.map((f) => f.id).join(',')}|${tick}`,
    onSwap: (map) => {
      for (const [slot, id] of Object.entries(map)) {
        if (slot === 'root') folderActions.assign(id, '')
        else if (slot.startsWith('f:')) folderActions.assign(id, slot.slice(2))
      }
      setTick((n) => n + 1) // makes Swapy read the page again, also when nothing moved
    },
  })

  if (!data) return <Skeleton className="h-40 w-full" />

  // A CV is named here, before it opens in the studio. It starts from the saved profile details.
  const addNew = async (name: string) => {
    const title = name.trim().slice(0, 60)
    const res = await createResume({ title, data: newCvFromProfile(readProfile(), title) }, activeFolder?.id)
    if (res.ok) router.push(`/studio/${res.id}`)
  }
  const rename = async (r: Item, title: string) => {
    const name = title.trim().slice(0, 60)
    putLiveDoc(r.id, { ...r.doc, title: name })
    await renameResume(r.id, name)
  }
  const duplicate = async (r: Item) => {
    const res = await duplicateResume(r.id)
    if (res.ok) router.push(`/studio/${res.id}`)
  }
  const remove = (id: string) => {
    setItems((all) => all.filter((x) => x.id !== id))
    folderActions.assign(id, '')
    tagActions.set(id, [])
    void deleteResume(id)
  }
  const createFolder = (name: string) => setCurrent(folderActions.add(name))
  const saveFolderName = (e: React.FormEvent) => {
    e.preventDefault()
    if (activeFolder && folderName.trim()) folderActions.rename(activeFolder.id, folderName)
    setRenamingFolder(false); setFolderName('')
  }
  const addTag = (id: string) => {
    if (tagText.trim()) tagActions.set(id, [...(tags[id] ?? []), tagText])
    setTagText(''); setTaggingId(null)
  }

  // "Resumes" is the main list: only resumes that are not inside a folder. Dropping one here takes it out of its folder.
  const pills = [{ id: ALL, name: 'Resumes' }]

  return (
    <div ref={rootRef} className="grid gap-4">
      <NameDialog
        open={naming} onOpenChange={setNaming}
        title="New resume" description={activeFolder ? `It will be filed in ${activeFolder.name}.` : 'Give your resume a name. You can change it later.'}
        label="Resume name" placeholder="Name your resume" submitLabel="Create" onSubmit={addNew}
      />
      <NameDialog
        open={addingFolder} onOpenChange={setAddingFolder}
        title="New folder" description="Folders help you group your resumes."
        label="Folder name" placeholder="Folder name" submitLabel="Create folder" maxLength={40} onSubmit={createFolder}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => setNaming(true)}><Plus /> Add new{activeFolder ? ` in ${activeFolder.name}` : ''}</Button>
        <div role="tablist" aria-label="Main list" className="flex flex-wrap items-center gap-1 rounded-full border bg-muted p-1">
          {pills.map((t) => (
            <span key={t.id} className="relative">
              <button
                role="tab" aria-selected={selected === t.id}
                onClick={() => { setCurrent(t.id); setConfirmFolder(false); setRenamingFolder(false) }}
                className={cn(
                  'flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1 text-sm font-medium transition',
                  selected === t.id ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {t.name}
              <span className="rounded-full bg-muted px-1.5 text-xs">{count(t.id)}</span>
              </button>
              <span data-swapy-slot="root" className="pointer-events-none absolute inset-0 rounded-full ring-primary data-[swapy-highlighted]:ring-2" />
            </span>
          ))}
        </div>

        <Button variant="outline" size="sm" onClick={() => { setAddingFolder(true); setRenamingFolder(false) }}><FolderPlus /> New folder</Button>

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

      {folders.length > 0 && (
        <div role="tablist" aria-label="Folders" className="flex flex-wrap gap-4 pt-1">
          {folders.map((f) => (
            <FolderCard
              key={f.id} slot={`f:${f.id}`} name={f.name} count={count(f.id)} selected={selected === f.id}
              onOpen={() => { setCurrent(selected === f.id ? ALL : f.id); setConfirmFolder(false); setRenamingFolder(false) }}
            />
          ))}
        </div>
      )}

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
              {confirmFolder && <span className="text-xs text-muted-foreground">Resumes inside go back to the main list. None are deleted.</span>}
            </>
          )}
        </div>
      )}

      {shown.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {items.length === 0 ? 'No resumes yet. Press "Add new" to create your first one.' : activeFolder ? 'This folder is empty. Drag a resume onto it, or use the ⋯ menu on a resume.' : 'Nothing here. Open a folder to see the resumes inside it.'}
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((r, index) => {
            const mine = tags[r.id] ?? []
            const href = `/studio/${r.id}`
            return (
              <div key={`r:${index}`} data-swapy-slot={`r:${index}`}>
              <div
                key={r.id} data-swapy-item={r.id}
                className="relative cursor-grab overflow-hidden rounded-xl border bg-card shadow-xs transition-shadow hover:shadow-md active:cursor-grabbing data-[swapy-dragging]:opacity-70"
              >
                <div className="relative">
                  <Link href={href} draggable={false} aria-label={`Open ${r.title || 'unnamed resume'}`}>
                    <CvThumbnail doc={r.doc} />
                  </Link>
                  <div data-swapy-no-drag className="absolute inset-x-2 bottom-2 flex flex-wrap items-center gap-1">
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

                  {renaming === r.id && (
                    <form
                      data-swapy-no-drag className="absolute inset-x-0 bottom-0 grid gap-2 rounded-t-xl border-t bg-popover p-3 shadow-lg"
                      onSubmit={(e) => { e.preventDefault(); if (renameText.trim()) void rename(r, renameText); setRenaming(null) }}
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
                  {deleting === r.id && (
                    <div data-swapy-no-drag className="absolute inset-x-0 bottom-0 grid gap-2 rounded-t-xl border-t bg-popover p-3 shadow-lg">
                      <p className="text-sm font-semibold">Delete this resume?</p>
                      <p className="text-xs text-muted-foreground">It is deleted from your account and cannot be undone.</p>
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => setDeleting(null)}>Cancel</Button>
                        <Button variant="destructive" size="sm" onClick={() => { remove(r.id); setDeleting(null) }}>Delete</Button>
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
                    <DropdownMenuTrigger render={<Button data-swapy-no-drag variant="ghost" size="icon-sm" aria-label={`Options for ${r.title || 'unnamed resume'}`} />}><MoreHorizontal /></DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="min-w-44">
                      <DropdownMenuItem onClick={() => { setRenaming(r.id); setRenameText(r.title) }}><Pencil /> Rename</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => void duplicate(r)}><Copy /> Duplicate</DropdownMenuItem>
                      <p className="px-1.5 pt-1.5 pb-1 text-xs text-muted-foreground">Move to folder</p>
                      <DropdownMenuItem onClick={() => folderActions.assign(r.id, '')}><Check className={cn(folderOf(r.id) !== NONE && 'invisible')} /> No folder</DropdownMenuItem>
                      {folders.map((f) => (
                        <DropdownMenuItem key={f.id} onClick={() => folderActions.assign(r.id, f.id)}><Check className={cn(folderOf(r.id) !== f.id && 'invisible')} /> {f.name}</DropdownMenuItem>
                      ))}
                      {folders.length === 0 && <p className="px-1.5 py-1 text-xs text-muted-foreground">Create a folder first.</p>}
                      <DropdownMenuItem variant="destructive" onClick={() => setDeleting(r.id)}><Trash2 /> Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
