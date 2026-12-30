import 'server-only'
import { and, count, desc, eq, inArray } from 'drizzle-orm'
import { db } from '@/db/client'
import { folders, resumes, resumeTags } from '@/db/schema'
import { requirePermission } from '@/lib/auth/dal'
import { CvDocumentSchema, type CvDocument } from './schema'

/** A saved CV with its folder and tags. `data` is the whole CV document, kept as JSON in Neon. */
export type StoredResume = {
  id: string
  title: string
  data: CvDocument
  updatedAt: string
  folderId: string | null
  tags: string[]
}

type Row = typeof resumes.$inferSelect

function toStored(row: Row, tags: string[]): StoredResume | null {
  const data = CvDocumentSchema.safeParse(row.data)
  if (!data.success) return null // a row that no longer fits the schema is skipped, not shown broken
  return { id: row.id, title: row.title, data: data.data, updatedAt: row.updatedAt.toISOString(), folderId: row.folderId, tags }
}

/** All CVs of the signed-in user, most recently edited first. */
export async function listResumes(): Promise<StoredResume[]> {
  const { userId } = await requirePermission('resumes:read')
  const rows = await db.select().from(resumes).where(eq(resumes.userId, userId)).orderBy(desc(resumes.updatedAt))
  const tagRows = rows.length ? await db.select().from(resumeTags).where(inArray(resumeTags.resumeId, rows.map((r) => r.id))) : []
  return rows.flatMap((r) => toStored(r, tagRows.filter((t) => t.resumeId === r.id).map((t) => t.tag).sort()) ?? [])
}

/** One CV of the signed-in user, or null when it does not exist or belongs to someone else. */
export async function getResume(id: string): Promise<StoredResume | null> {
  const { userId } = await requirePermission('resumes:read')
  const [row] = await db.select().from(resumes).where(and(eq(resumes.id, id), eq(resumes.userId, userId))).limit(1)
  if (!row) return null
  const tagRows = await db.select().from(resumeTags).where(eq(resumeTags.resumeId, id))
  return toStored(row, tagRows.map((t) => t.tag).sort())
}

/** How many CVs the signed-in user has. */
export async function countResumes() {
  const { userId } = await requirePermission('resumes:read')
  const [row] = await db.select({ total: count() }).from(resumes).where(eq(resumes.userId, userId))
  return row.total
}

export async function listFolders() {
  const { userId } = await requirePermission('resumes:read')
  return db.select({ id: folders.id, name: folders.name }).from(folders).where(eq(folders.userId, userId)).orderBy(folders.position, folders.name)
}
