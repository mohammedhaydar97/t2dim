import { ProfileOverview } from '@/features/resume/components/profile-overview'
import { verifySession } from '@/lib/auth/dal'

export const metadata = { title: 'Profile · t2dim' }

export default async function ProfilePage() {
  await verifySession()
  return (
    // As high as the window, less the top bar (3.5rem) and the padding around the page (3rem), so nothing scrolls.
    <div className="flex h-[calc(100svh-6.5rem)] flex-col gap-4">
      <h1 className="text-2xl font-semibold">Profile</h1>
      <ProfileOverview />
    </div>
  )
}
