'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { devLogin, login } from '@/lib/auth/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useFormFields } from '@/hooks/use-form-fields'

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined)
  const field = useFormFields()

  return (
    <form action={action} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required {...field('email')} />
        {state?.fieldErrors?.email && (
          <p className="text-sm text-destructive">{state.fieldErrors.email[0]}</p>
        )}
      </div>
      <div className="grid gap-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
          <Link href="/forgot-password" className="text-xs text-muted-foreground underline underline-offset-4">Forgot password?</Link>
        </div>
        <Input id="password" name="password" type="password" autoComplete="current-password" required {...field('password')} />
        {state?.fieldErrors?.password && (
          <p className="text-sm text-destructive">{state.fieldErrors.password[0]}</p>
        )}
      </div>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? 'Signing in…' : 'Sign in'}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        New here? <Link href="/sign-up" className="font-medium text-foreground underline underline-offset-4">Create an account</Link>
      </p>
      {process.env.NODE_ENV !== 'production' && (
        <Button type="submit" variant="outline" formAction={devLogin} formNoValidate>
          Continue without signing in (dev)
        </Button>
      )}
    </form>
  )
}
