import { ProfileForm } from '@/features/profile/components/profile-form'
import { verifySession } from '@/lib/auth/dal'

export default async function ProfilePage() {
  await verifySession()
  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-semibold">Profile</h1>
      <ProfileForm />
    </div>
  )
}
