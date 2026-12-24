import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { CvStudio } from '@/features/resume/components/cv-studio'
import { resumesApi } from '@/features/resume/api'
import { ApiError } from '@/lib/api/errors'
import { requirePermission } from '@/lib/auth/dal'

async function loadResume(id: string) {
  try {
    return await resumesApi.get(id)
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound()
    throw e
  }
}

// Reads the session and the URL, so it streams inside <Suspense> (Cache Components).
async function StudioLoader({ params }: { params: PageProps<'/studio/[id]'>['params'] }) {
  await requirePermission('resumes:write')
  const { id } = await params
  if (id === 'new') return <CvStudio resumeId={null} initial={null} />
  // A resume that only exists in this browser: the studio loads it from its local draft.
  if (id.startsWith('local-')) return <CvStudio resumeId={id} initial={null} />

  const resume = await loadResume(id)
  // CVs saved before names were required carry the backend title; "Untitled CV" counts as unnamed.
  const title = resume.data.title || (resume.title === 'Untitled CV' ? '' : resume.title)
  return <CvStudio resumeId={resume.id} initial={{ ...resume.data, title }} updatedAt={resume.updatedAt} />
}

/** /studio/new starts a CV; /studio/:id opens a saved one. */
export default function StudioPage({ params }: PageProps<'/studio/[id]'>) {
  return (
    <Suspense fallback={<p style={{ margin: 0, padding: 28, fontSize: 13, color: '#c9d1de' }}>Loading CV Studio…</p>}>
      <StudioLoader params={params} />
    </Suspense>
  )
}
