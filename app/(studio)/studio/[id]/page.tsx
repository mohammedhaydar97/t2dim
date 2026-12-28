import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { CvStudio } from '@/features/resume/components/cv-studio'
import { getResume } from '@/features/resume/queries'
import { ProfileHydrator } from '@/features/profile/components/profile-hydrator'
import { getProfile } from '@/features/profile/queries'
import { requirePermission } from '@/lib/auth/dal'

// Reads the session and the URL, so it streams inside <Suspense> (Cache Components).
async function StudioLoader({ params }: { params: PageProps<'/studio/[id]'>['params'] }) {
  await requirePermission('resumes:write')
  const { id } = await params
  const [{ userId, profile }, resume] = await Promise.all([getProfile(), id === 'new' ? null : getResume(id)])
  // The profile is loaded before the studio: a new CV and empty contact fields are filled from it.
  const hydrate = <ProfileHydrator userId={userId} profile={profile} />
  if (id === 'new') return <>{hydrate}<CvStudio resumeId={null} initial={null} /></>
  if (!resume) notFound()
  return <>{hydrate}<CvStudio resumeId={resume.id} initial={{ ...resume.data, title: resume.data.title || resume.title }} savedAt={Date.parse(resume.updatedAt)} /></>
}

/** /studio/new starts a CV; /studio/:id opens a saved one. */
export default function StudioPage({ params }: PageProps<'/studio/[id]'>) {
  return (
    <Suspense fallback={<p style={{ margin: 0, padding: 28, fontSize: 13, color: '#c9d1de' }}>Loading CV Studio…</p>}>
      <StudioLoader params={params} />
    </Suspense>
  )
}
