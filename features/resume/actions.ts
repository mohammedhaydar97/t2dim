'use server'

import { and, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { db } from '@/db/client'
import { resumes } from '@/db/schema'
import { requirePermission } from '@/lib/auth/dal'
import { moveResume } from './folders/actions'
import { CvDocumentSchema, ResumeInputSchema } from './schema'

export type SaveResult = { ok: true; id: string; updatedAt: string } | { ok: false; error: string }

/** Makes the browser fetch the Resumes page again instead of showing the copy it kept. */
const refreshLibrary = () => revalidatePath('/dashboard/resumes')

// Server actions are public endpoints: always re-check permission, validate, and filter by the user.

/** Saves a CV. With no id it creates one. Called by the studio's autosave, so it returns a result instead of redirecting. */
export async function saveResume(id: string | null, raw: unknown): Promise<SaveResult> {
  const { userId } = await requirePermission('resumes:write')
  const parsed = ResumeInputSchema.safeParse(raw)
  if (!parsed.success) return { ok: false, error: 'Invalid resume data.' }
  const { title, data } = parsed.data

  try {
    const now = new Date()
    if (id) {
      const [row] = await db.update(resumes).set({ title, data, updatedAt: now })
        .where(and(eq(resumes.id, id), eq(resumes.userId, userId))).returning({ id: resumes.id })
      if (row) refreshLibrary()
      return row ? { ok: true, id, updatedAt: now.toISOString() } : { ok: false, error: 'Resume not found.' }
    }
    const newId = crypto.randomUUID()
    await db.insert(resumes).values({ id: newId, userId, title, data, createdAt: now, updatedAt: now })
    refreshLibrary()
    return { ok: true, id: newId, updatedAt: now.toISOString() }
  } catch {
    return { ok: false, error: 'Could not save to the database.' }
  }
}

/** Creates a CV from a starting document, optionally inside a folder. Returns its id. */
export async function createResume(raw: unknown, folderId?: string): Promise<SaveResult> {
  const saved = await saveResume(null, raw)
  if (saved.ok && folderId) {
    await moveResume(saved.id, folderId)
  }
  return saved
}

export async function renameResume(id: string, title: string): Promise<{ ok: boolean }> {
  const { userId } = await requirePermission('resumes:write')
  const name = title.trim().slice(0, 60)
  if (!name) return { ok: false }
  const [row] = await db.select({ data: resumes.data }).from(resumes).where(and(eq(resumes.id, id), eq(resumes.userId, userId))).limit(1)
  const doc = CvDocumentSchema.safeParse(row?.data)
  if (!row || !doc.success) return { ok: false }
  await db.update(resumes).set({ title: name, data: { ...doc.data, title: name }, updatedAt: new Date() })
    .where(and(eq(resumes.id, id), eq(resumes.userId, userId)))
  refreshLibrary()
  return { ok: true }
}

/** Copies a CV into the same folder with " copy" added to its name. Returns the new id. */
export async function duplicateResume(id: string): Promise<SaveResult> {
  const { userId } = await requirePermission('resumes:write')
  const [row] = await db.select().from(resumes).where(and(eq(resumes.id, id), eq(resumes.userId, userId))).limit(1)
  const doc = CvDocumentSchema.safeParse(row?.data)
  if (!row || !doc.success) return { ok: false, error: 'Resume not found.' }
  const title = `${row.title || 'Untitled'} copy`.slice(0, 60)
  const newId = crypto.randomUUID()
  const now = new Date()
  await db.insert(resumes).values({ id: newId, userId, title, data: { ...doc.data, title }, folderId: row.folderId, createdAt: now, updatedAt: now })
  refreshLibrary()
  return { ok: true, id: newId, updatedAt: now.toISOString() }
}

export async function deleteResume(id: string): Promise<{ ok: boolean }> {
  const { userId } = await requirePermission('resumes:write')
  const gone = await db.delete(resumes).where(and(eq(resumes.id, id), eq(resumes.userId, userId))).returning({ id: resumes.id })
  refreshLibrary()
  return { ok: gone.length > 0 }
}
