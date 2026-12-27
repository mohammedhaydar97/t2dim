'use server'

import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/db/client'
import { folders, resumes, resumeTags } from '@/db/schema'
import { requirePermission } from '@/lib/auth/dal'

const IdSchema = z.string().min(1).max(64)
const NameSchema = z.string().trim().min(1).max(40)
const TagsSchema = z.array(z.string().trim().min(1).max(24)).max(30)

/** The browser picks the id so the folder shows up at once; the server checks it and saves it for this user. */
export async function createFolder(id: string, name: string): Promise<{ ok: boolean }> {
  const { userId } = await requirePermission('resumes:write')
  const parsed = z.object({ id: IdSchema, name: NameSchema }).safeParse({ id, name })
  if (!parsed.success) return { ok: false }
  await db.insert(folders).values({ ...parsed.data, userId }).onConflictDoNothing()
  return { ok: true }
}

export async function renameFolder(id: string, name: string): Promise<{ ok: boolean }> {
  const { userId } = await requirePermission('resumes:write')
  const parsed = NameSchema.safeParse(name)
  if (!parsed.success) return { ok: false }
  await db.update(folders).set({ name: parsed.data }).where(and(eq(folders.id, id), eq(folders.userId, userId)))
  return { ok: true }
}

/** The resumes inside move to Unfiled (the database sets their folder to null). None are deleted. */
export async function deleteFolder(id: string): Promise<{ ok: boolean }> {
  const { userId } = await requirePermission('resumes:write')
  await db.delete(folders).where(and(eq(folders.id, id), eq(folders.userId, userId)))
  return { ok: true }
}

/** An empty folder id means Unfiled. */
export async function moveResume(resumeId: string, folderId: string): Promise<{ ok: boolean }> {
  const { userId } = await requirePermission('resumes:write')
  if (folderId) {
    const [own] = await db.select({ id: folders.id }).from(folders).where(and(eq(folders.id, folderId), eq(folders.userId, userId))).limit(1)
    if (!own) return { ok: false }
  }
  const moved = await db.update(resumes).set({ folderId: folderId || null })
    .where(and(eq(resumes.id, resumeId), eq(resumes.userId, userId))).returning({ id: resumes.id })
  return { ok: moved.length > 0 }
}

export async function setResumeTags(resumeId: string, tags: string[]): Promise<{ ok: boolean }> {
  const { userId } = await requirePermission('resumes:write')
  const parsed = TagsSchema.safeParse(tags)
  if (!parsed.success) return { ok: false }
  const [own] = await db.select({ id: resumes.id }).from(resumes).where(and(eq(resumes.id, resumeId), eq(resumes.userId, userId))).limit(1)
  if (!own) return { ok: false }
  const clean = [...new Set(parsed.data)]
  await db.transaction(async (tx) => {
    await tx.delete(resumeTags).where(eq(resumeTags.resumeId, resumeId))
    if (clean.length) await tx.insert(resumeTags).values(clean.map((tag) => ({ resumeId, tag })))
  })
  return { ok: true }
}
