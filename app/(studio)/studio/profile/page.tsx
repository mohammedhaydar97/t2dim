import { Suspense } from 'react'
import { CvStudio } from '@/features/resume/components/cv-studio'
import { ProfileHydrator } from '@/features/profile/components/profile-hydrator'
import { getProfile } from '@/features/profile/queries'

export const metadata = { title: 'My profile · t2dim' }

async function ProfileStudio() {
  const { userId, profile } = await getProfile()
  return <><ProfileHydrator userId={userId} profile={profile} /><CvStudio resumeId={null} initial={profile} mode="profile" /></>
}

/** Your profile, edited in CV Studio like any CV. Every new CV starts as a copy of it. */
export default function ProfileStudioPage() {
  return (
    <Suspense fallback={<p style={{ margin: 0, padding: 28, fontSize: 13, color: '#c9d1de' }}>Loading your profile…</p>}>
      <ProfileStudio />
    </Suspense>
  )
}
