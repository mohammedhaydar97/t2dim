import { Suspense } from 'react'
import { TrackerBoard } from '@/features/tracker/components/tracker-board'
import { listResumes } from '@/features/resume/queries'
import type { ResumeOption } from '@/features/tracker/schema'
import { Skeleton } from '@/components/ui/skeleton'
import { verifySession } from '@/lib/auth/dal'

/** Resumes an application can link to. If the database is down the tracker still works, just without the list. */
async function loadResumes(): Promise<{ resumes: ResumeOption[]; failed: boolean }> {
  try {
    const list = await listResumes()
    return { resumes: list.map((r) => ({ id: r.id, title: r.title || r.data.content.name || 'Untitled CV' })), failed: false }
  } catch {
    return { resumes: [], failed: true }
  }
}

async function Board() {
  await verifySession()
  const { resumes, failed } = await loadResumes()
  return <TrackerBoard resumes={resumes} resumesUnavailable={failed} />
}

export default function ApplicationsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full" />}>
      <Board />
    </Suspense>
  )
}
