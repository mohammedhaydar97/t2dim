'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  label: string
  placeholder?: string
  submitLabel: string
  maxLength?: number
  /** Called with the trimmed name. The dialog closes afterwards. */
  onSubmit: (name: string) => void
}

/** A pop-up that asks for one name. The input is focused as soon as it opens. */
export function NameDialog({ open, onOpenChange, ...rest }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>{open && <NameForm onClose={() => onOpenChange(false)} {...rest} />}</DialogContent>
    </Dialog>
  )
}

// Mounted only while open, so the name starts empty every time.
function NameForm({ title, description, label, placeholder, submitLabel, maxLength = 60, onSubmit, onClose }: Omit<Props, 'open' | 'onOpenChange'> & { onClose: () => void }) {
  const [name, setName] = useState('')
  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        const value = name.trim()
        if (!value) return
        onSubmit(value)
        onClose()
      }}
    >
      <div className="grid gap-1">
        <DialogTitle>{title}</DialogTitle>
        {description && <DialogDescription>{description}</DialogDescription>}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="name-dialog-input">{label}</Label>
        <Input id="name-dialog-input" autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder={placeholder} maxLength={maxLength} />
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={!name.trim()}>{submitLabel}</Button>
      </div>
    </form>
  )
}
