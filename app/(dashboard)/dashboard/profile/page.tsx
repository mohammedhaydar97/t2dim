import { ProfileOverview } from '@/features/resume/components/profile-overview'
import { verifySession } from '@/lib/auth/dal'

export const metadata = { title: 'Profile · t2dim' }

export default async function ProfilePage() {
  await verifySession()
  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-semibold">Profile</h1>
      <ProfileOverview />
    </div>
  )
}
