import { Suspense } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { requirePermission } from '@/lib/auth/dal'
import { ResumeLibrary } from '@/features/resume/components/resume-library'
import { listFolders, listResumes } from '@/features/resume/queries'

async function Library() {
  await requirePermission('resumes:read')
  const [resumes, folders] = await Promise.all([listResumes(), listFolders()])
  return (
    <ResumeLibrary
      resumes={resumes.map((r) => ({ id: r.id, title: r.title, name: r.data.content.name, updatedAt: Date.parse(r.updatedAt), doc: r.data }))}
      folders={folders}
      assignments={Object.fromEntries(resumes.filter((r) => r.folderId).map((r) => [r.id, r.folderId as string]))}
      tags={Object.fromEntries(resumes.filter((r) => r.tags.length).map((r) => [r.id, r.tags]))}
    />
  )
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
