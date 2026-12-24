'use client'

import { Camera, Mail, MapPin, Phone, Trash2, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { readPhoto } from '@/features/resume/export/download'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { saveProfile, useProfile } from '../store'
import type { Profile } from '../schema'

const FIELDS: { key: keyof Profile; label: string; placeholder: string; type: string; autoComplete: string; icon: typeof Mail }[] = [
  { key: 'name', label: 'Full name', placeholder: 'Your name', type: 'text', autoComplete: 'name', icon: UserRound },
  { key: 'phone', label: 'Phone number', placeholder: '+961 70 123 456', type: 'tel', autoComplete: 'tel', icon: Phone },
  { key: 'email', label: 'Email', placeholder: 'you@example.com', type: 'email', autoComplete: 'email', icon: Mail },
  { key: 'location', label: 'Location', placeholder: 'City, Country', type: 'text', autoComplete: 'address-level2', icon: MapPin },
]

export function ProfileForm() {
  const profile = useProfile()
  const [photoError, setPhotoError] = useState('')
  if (!profile) return <Skeleton className="h-72 w-full max-w-xl" />

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>Your details</CardTitle>
        <CardDescription>
          Saved as you type. New CVs start with these details and picture, and a CV can load them again from Preferences.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="flex items-center gap-4">
          <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-full border bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {profile.photo ? <img src={profile.photo} alt="Profile picture" className="size-full object-cover" /> : <UserRound className="size-8 text-muted-foreground" />}
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="pf-photo">Profile picture</Label>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" nativeButton={false} render={<label htmlFor="pf-photo" className="cursor-pointer" />}>
                <Camera /> {profile.photo ? 'Change' : 'Upload'}
              </Button>
              {profile.photo && <Button type="button" variant="ghost" size="sm" onClick={() => saveProfile({ photo: '' })}><Trash2 /> Remove</Button>}
            </div>
            <input
              id="pf-photo" type="file" accept="image/*" className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (!file) return
                setPhotoError('')
                readPhoto(file).then((photo) => saveProfile({ photo })).catch(() => setPhotoError('Could not read that file. Choose a JPG or PNG picture.'))
              }}
            />
            {photoError && <p role="alert" className="text-xs text-destructive">{photoError}</p>}
          </div>
        </div>
        {FIELDS.map(({ key, label, placeholder, type, autoComplete, icon: Icon }) => (
          <div key={key} className="grid gap-1.5">
            <Label htmlFor={`pf-${key}`}>{label}</Label>
            <div className="relative">
              <Icon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id={`pf-${key}`} type={type} autoComplete={autoComplete} value={profile[key]} placeholder={placeholder}
                onChange={(e) => saveProfile({ [key]: e.target.value })} className="pl-8"
              />
            </div>
          </div>
        ))}
        <p className="text-xs text-muted-foreground">Kept on this device only.</p>
      </CardContent>
    </Card>
  )
}
