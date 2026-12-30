import { Suspense } from 'react'
import { AppSidebar } from '@/components/dashboard/app-sidebar'
import { Skeleton } from '@/components/ui/skeleton'
import { ThemeToggle } from '@/components/theme-toggle'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { Toaster } from '@/components/ui/sonner'
import { ProfileHydrator } from '@/features/profile/components/profile-hydrator'
import { getProfile } from '@/features/profile/queries'
import { TrackerHydrator } from '@/features/tracker/components/tracker-hydrator'
import { getTracker } from '@/features/tracker/queries'
import { verifySession } from '@/lib/auth/dal'

// Cache Components: the shell is static; anything reading the session
// (cookies) must stream inside <Suspense>.
async function SessionSidebar() {
  const session = await verifySession()
  return <AppSidebar role={session.role} />
}

/** Loads the saved profile and applications first, so every dashboard screen (and new CVs) can use them. */
async function WithSavedData({ children }: { children: React.ReactNode }) {
  const [{ userId, profile }, tracker] = await Promise.all([getProfile(), getTracker()])
  return <><ProfileHydrator userId={userId} profile={profile} /><TrackerHydrator userId={tracker.userId} state={tracker.state} />{children}</>
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <Suspense fallback={<Skeleton className="hidden h-svh w-64 md:block" />}>
        <SessionSidebar />
      </Suspense>
      <SidebarInset className="min-w-0">
        <header className="flex h-14 items-center gap-2 border-b px-4">
          <SidebarTrigger />
          <div className="ml-auto"><ThemeToggle /></div>
        </header>
        <div className="p-6">
          <Suspense fallback={<Skeleton className="h-40 w-full" />}><WithSavedData>{children}</WithSavedData></Suspense>
        </div>
      </SidebarInset>
      <Toaster />
    </SidebarProvider>
  )
}
