import { Suspense } from 'react'
import { AppSidebar } from '@/components/dashboard/app-sidebar'
import { Skeleton } from '@/components/ui/skeleton'
import { ThemeToggle } from '@/components/theme-toggle'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { ProfileHydrator } from '@/features/profile/components/profile-hydrator'
import { getProfile } from '@/features/profile/queries'
import { verifySession } from '@/lib/auth/dal'

// Cache Components: the shell is static; anything reading the session
// (cookies) must stream inside <Suspense>.
async function SessionSidebar() {
  const session = await verifySession()
  return <AppSidebar role={session.role} />
}

/** Loads the saved profile first, so every dashboard screen (and new CVs) can use it. */
async function WithProfile({ children }: { children: React.ReactNode }) {
  const { userId, profile } = await getProfile()
  return <><ProfileHydrator userId={userId} profile={profile} />{children}</>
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
          <Suspense fallback={<Skeleton className="h-40 w-full" />}><WithProfile>{children}</WithProfile></Suspense>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
