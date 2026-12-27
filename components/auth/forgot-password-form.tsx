'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { requestPasswordReset } from '@/lib/auth/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useFormFields } from '@/hooks/use-form-fields'

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, undefined)
  const field = useFormFields()

  if (state?.sent) {
    return (
      <div className="grid gap-4">
        <p role="status" className="text-sm">
          If an account exists for that email, a reset link is on its way. It expires in 1 hour.
        </p>
        <Link href="/login" className="text-center text-sm font-medium underline underline-offset-4">Back to sign in</Link>
      </div>
    )
  }

  return (
    <form action={action} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required {...field('email')} />
        {state?.fieldErrors?.email && <p className="text-sm text-destructive">{state.fieldErrors.email[0]}</p>}
      </div>
      {state?.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" disabled={pending}>{pending ? 'Sending…' : 'Send reset link'}</Button>
      <p className="text-center text-sm text-muted-foreground">
        <Link href="/login" className="font-medium text-foreground underline underline-offset-4">Back to sign in</Link>
      </p>
    </form>
  )
}
