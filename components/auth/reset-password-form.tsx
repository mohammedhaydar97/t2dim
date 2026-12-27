'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { resetPassword } from '@/lib/auth/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useFormFields } from '@/hooks/use-form-fields'

const FIELDS = [
  { name: 'password', label: 'New password', hint: 'At least 8 characters.' },
  { name: 'confirm', label: 'Confirm new password' },
] as const

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPassword, undefined)
  const field = useFormFields()

  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="token" value={token} />
      {FIELDS.map((f) => (
        <div key={f.name} className="grid gap-2">
          <Label htmlFor={f.name}>{f.label}</Label>
          <Input id={f.name} name={f.name} type="password" autoComplete="new-password" required {...field(f.name)} />
          {state?.fieldErrors?.[f.name] ? (
            <p className="text-sm text-destructive">{state.fieldErrors[f.name][0]}</p>
          ) : (
            'hint' in f && <p className="text-xs text-muted-foreground">{f.hint}</p>
          )}
        </div>
      ))}
      {state?.fieldErrors?.token && <p role="alert" className="text-sm text-destructive">{state.fieldErrors.token[0]}</p>}
      {state?.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" disabled={pending}>{pending ? 'Saving…' : 'Set new password'}</Button>
      <p className="text-center text-sm text-muted-foreground">
        <Link href="/forgot-password" className="font-medium text-foreground underline underline-offset-4">Request a new link</Link>
      </p>
    </form>
  )
}
