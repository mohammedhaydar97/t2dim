import { Suspense } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { countResumes } from '@/features/resume/queries'
import { Overview } from '@/features/tracker/components/overview/overview'
import { verifySession } from '@/lib/auth/dal'

export const metadata = { title: 'Dashboard · t2dim' }

async function Stats() {
  await verifySession()
  return <Overview resumeCount={await countResumes()} />
}

export default function DashboardPage() {
  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <Stats />
      </Suspense>
    </div>
  )
}
