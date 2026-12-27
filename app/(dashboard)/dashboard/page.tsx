import { Overview } from '@/features/tracker/components/overview/overview'
import { verifySession } from '@/lib/auth/dal'

export const metadata = { title: 'Dashboard · t2dim' }

export default async function DashboardPage() {
  await verifySession()
  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <Overview />
    </div>
  )
}
