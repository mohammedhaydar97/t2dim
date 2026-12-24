import { TrackerBoard } from '@/features/tracker/components/tracker-board'
import { resumesApi } from '@/features/resume/api'
import type { ResumeOption } from '@/features/tracker/schema'
import { verifySession } from '@/lib/auth/dal'

/** Resumes an application can link to. If the backend is down the tracker still works, just without the list. */
async function loadResumes(): Promise<{ resumes: ResumeOption[]; failed: boolean }> {
  try {
    const list = await resumesApi.list()
    return { resumes: list.map((r) => ({ id: r.id, title: r.title || r.data.content.name || 'Untitled CV' })), failed: false }
  } catch {
    return { resumes: [], failed: true }
  }
}

export default async function ApplicationsPage() {
  await verifySession()
  const { resumes, failed } = await loadResumes()
  return <TrackerBoard resumes={resumes} resumesUnavailable={failed} />
}
