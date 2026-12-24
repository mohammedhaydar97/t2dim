import { ThemeToggle } from '@/components/theme-toggle'
import { Logo } from '@/components/logo'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-svh items-center justify-center p-6">
      <div className="absolute top-4 right-4"><ThemeToggle /></div>
      <div className="flex w-full max-w-sm flex-col items-center gap-6">
        <div className="flex items-center gap-2 text-xl font-semibold tracking-tight"><Logo className="size-9" /><span>t2dim</span></div>
        {children}
      </div>
    </main>
  )
}
