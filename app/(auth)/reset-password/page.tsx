import Link from 'next/link'
import { ResetPasswordForm } from '@/components/auth/reset-password-form'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export const metadata = { title: 'Choose a new password · t2dim' }

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>
}) {
  const { token, error } = await searchParams
  const invalid = !token || !!error

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Choose a new password</CardTitle>
        <CardDescription>
          {invalid ? 'This reset link is invalid or has expired.' : 'Pick something you have not used before.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {invalid ? (
          <Link href="/forgot-password" className="text-sm font-medium underline underline-offset-4">Request a new link</Link>
        ) : (
          <ResetPasswordForm token={token} />
        )}
      </CardContent>
    </Card>
  )
}
