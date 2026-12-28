import Link from 'next/link'
import { Suspense } from 'react'
import { ResetPasswordForm } from '@/components/auth/reset-password-form'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

export const metadata = { title: 'Choose a new password · t2dim' }

type Search = Promise<{ token?: string; error?: string }>

// The token comes from the URL, so this part streams inside <Suspense> (Cache Components).
async function ResetContent({ searchParams }: { searchParams: Search }) {
  const { token, error } = await searchParams
  if (!token || error) {
    return (
      <div className="grid gap-3 text-sm">
        <p className="text-muted-foreground">This reset link is invalid or has expired.</p>
        <Link href="/forgot-password" className="font-medium underline underline-offset-4">Request a new link</Link>
      </div>
    )
  }
  return <ResetPasswordForm token={token} />
}

export default function ResetPasswordPage({ searchParams }: { searchParams: Search }) {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Choose a new password</CardTitle>
        <CardDescription>Pick something you have not used before.</CardDescription>
      </CardHeader>
      <CardContent>
        <Suspense fallback={<Skeleton className="h-40 w-full" />}>
          <ResetContent searchParams={searchParams} />
        </Suspense>
      </CardContent>
    </Card>
  )
}
