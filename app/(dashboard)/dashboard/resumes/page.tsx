import { Suspense } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { requirePermission } from '@/lib/auth/dal'
import { resumesApi } from '@/features/resume/api'
import { ResumeLibrary, type ServerResume } from '@/features/resume/components/resume-library'

/** Resumes on the server. While there is no backend this is empty and the page shows the ones saved in this browser. */
async function loadServerResumes(): Promise<ServerResume[]> {
  try {
    const list = await resumesApi.list()
    return list.map((r) => ({ id: r.id, title: r.title, name: r.data.content.name, updatedAt: r.updatedAt ? Date.parse(r.updatedAt) : 0 }))
  } catch {
    return []
  }
}

async function Library() {
  await requirePermission('resumes:read')
  return <ResumeLibrary server={await loadServerResumes()} />
}

export default function ResumesPage() {
  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-semibold">Resumes</h1>
      <Suspense fallback={<Skeleton className="h-24 w-full" />}>
        <Library />
      </Suspense>
    </div>
  )
}
