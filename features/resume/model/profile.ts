import type { Profile } from '@/features/profile/schema'
import type { CvContent, CvDocument } from '../schema'
import { PHONE_COUNTRIES } from './catalog'
import { parsePhone } from './phone'

/** The CV contact fields from a saved profile. Empty profile fields are left out, so they never wipe what is on the CV. */
export function contactFromProfile(p: Profile, currentCountry = PHONE_COUNTRIES[0].id): Partial<CvContent> {
  const out: Partial<CvContent> = {}
  if (p.name.trim()) out.name = p.name.trim()
  if (p.email.trim()) out.email = p.email.trim()
  if (p.location.trim()) out.location = p.location.trim()
  if (p.photo) out.photo = p.photo
  if (p.phone.trim()) {
    const r = parsePhone(p.phone, currentCountry)
    out.phone = r.phone
    out.phoneCc = r.cc
    out.phoneNat = r.nat
  }
  return out
}

export const withProfile = (doc: CvDocument, p: Profile): CvDocument => ({
  ...doc,
  content: { ...doc.content, ...contactFromProfile(p, doc.content.phoneCc) },
})
