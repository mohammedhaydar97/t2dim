import type { Profile } from '@/features/profile/schema'
import type { CvContent, CvDocument } from '../schema'
import { sampleDocument, uid } from './defaults'

// The profile is itself a CV document (features/profile/schema.ts): you fill it in CV Studio like any resume.

/** The contact fields a CV takes from the profile. */
const CONTACT_KEYS = ['name', 'title', 'email', 'phone', 'phoneCc', 'phoneNat', 'phone2', 'location', 'country', 'city', 'address', 'dob', 'site', 'photo'] as const

/** The profile's contact details. Empty ones are left out, so they never wipe what is on a CV. */
export function contactFromProfile(p: Profile): Partial<CvContent> {
  const out: Partial<CvContent> = {}
  for (const k of CONTACT_KEYS) if (String(p.content[k] ?? '').trim()) Object.assign(out, { [k]: p.content[k] })
  if (!String(p.content.phone).trim()) { delete out.phoneCc; delete out.phoneNat }
  return out
}

export const withProfile = (doc: CvDocument, p: Profile): CvDocument => ({
  ...doc,
  content: { ...doc.content, ...contactFromProfile(p) },
})

/** True when the profile has something in it beyond an empty template. */
function profileHasContent(p: Profile): boolean {
  const c = p.content
  const jobs = [...c.exp, ...c.vol].some((j) => j.role.trim() || j.company.trim() || j.bullets.trim() || j.desc.trim())
  const edu = c.edu.some((e) => e.degree.trim() || e.school.trim())
  return !!(c.name.trim() || c.summary.trim() || jobs || edu || c.langs.trim() || Object.values(c.lists).some((v) => v.trim()))
}

/** The contact fields of the example CV. A new CV must not keep these: they are someone else's details. */
const SAMPLE_CONTACTS: Partial<CvContent> = {
  name: '', title: '', email: '', phone: '', phoneNat: '', phone2: '', location: '', country: '', city: '', address: '', dob: '', site: '', photo: '', soc: {},
}

/**
 * A new CV. When the profile is filled in, the CV is a copy of it: content, sections, layout and look.
 * With an empty profile it is the example CV, so there is something to start from.
 */
export function newCvFromProfile(p: Profile, title: string): CvDocument {
  if (!profileHasContent(p)) return { ...sampleDocument(), content: { ...sampleDocument().content, ...SAMPLE_CONTACTS }, title }
  const c = p.content
  // New ids, so two CVs made from the same profile never share an entry.
  return { ...p, title, content: { ...c, exp: c.exp.map((x) => ({ ...x, id: uid() })), vol: c.vol.map((x) => ({ ...x, id: uid() })), edu: c.edu.map((x) => ({ ...x, id: uid() })) } }
}

/** An existing CV: profile details fill the contact fields that are empty, and never replace what is already there. */
export function fillFromProfile(doc: CvDocument, p: Profile): CvDocument {
  const c = doc.content
  const from = contactFromProfile(p)
  const patch: Partial<CvContent> = {}
  if (!c.name.trim() && from.name) patch.name = from.name
  if (!c.email.trim() && from.email) patch.email = from.email
  if (!c.location.trim() && !c.city.trim() && !c.country.trim() && from.location) patch.location = from.location
  if (!c.photo && from.photo) patch.photo = from.photo
  if (!c.phone.trim() && from.phone) Object.assign(patch, { phone: from.phone, phoneCc: from.phoneCc ?? c.phoneCc, phoneNat: from.phoneNat ?? '' })
  return Object.keys(patch).length ? { ...doc, content: { ...c, ...patch } } : doc
}

const LEGACY_RANGE = /^\s*(\d{4})(?:[-/](\d{1,2}))?\s*(?:[–—-]|to)\s*(\d{4}(?:[-/]\d{1,2})?|present|now|current)\s*$/i
const asDate = (y: string, m?: string) => (m ? `${y}-${m.padStart(2, '0')}` : y)

/**
 * Entries from older documents keep their dates as one text, like "2015 – 2019". Turn those into start and end
 * dates, so the date fields show them and a month can be added. Anything that does not read as a range stays text.
 */
export function upgradeLegacyDates(doc: CvDocument): CvDocument {
  let changed = false
  const fix = <T extends { start: string; end: string; current: boolean; dates: string }>(x: T): T => {
    if (x.start || x.end || x.current || !x.dates) return x
    const m = LEGACY_RANGE.exec(x.dates)
    if (!m) return x
    changed = true
    const tail = /^(\d{4})(?:[-/](\d{1,2}))?$/.exec(m[3])
    return { ...x, start: asDate(m[1], m[2]), end: tail ? asDate(tail[1], tail[2]) : '', current: !tail, dates: '' }
  }
  const c = doc.content
  const next = { ...c, edu: c.edu.map(fix), exp: c.exp.map(fix), vol: c.vol.map(fix) }
  return changed ? { ...doc, content: next } : doc
}
