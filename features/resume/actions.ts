'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requirePermission } from '@/lib/auth/dal'
import { resumesApi } from './api'
import { ResumeInputSchema } from './schema'

export type SaveResult = { ok: true; id: string; updatedAt?: string } | { ok: false; error: string }

// Server actions are public endpoints: always re-check permission + validate.
// Called by the studio's autosave, so it returns a result instead of redirecting.
export async function saveResume(id: string | null, raw: unknown): Promise<SaveResult> {
  await requirePermission('resumes:write')
  const parsed = ResumeInputSchema.safeParse(raw)
  if (!parsed.success) return { ok: false, error: 'Invalid resume data.' }

  try {
    const saved = id ? await resumesApi.update(id, parsed.data) : await resumesApi.create(parsed.data)
    return { ok: true, id: saved.id, updatedAt: saved.updatedAt }
  } catch {
    return { ok: false, error: 'Could not reach the server.' }
  }
}

export async function deleteResume(id: string) {
  await requirePermission('resumes:write')
  await resumesApi.remove(id)
  revalidatePath('/dashboard/resumes')
  redirect('/dashboard/resumes')
}
