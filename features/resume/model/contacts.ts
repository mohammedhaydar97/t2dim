import { formatDob, isContactShown, socialLinks } from './format'
import type { CvDocument } from '../schema'

export type ContactKind = 'mail' | 'phone' | 'loc' | 'dob' | 'site' | 'soc'
export type ContactSlot = { key: string; text: string; placeholder: string; kind: ContactKind }

type Key = 'location' | 'email' | 'phone' | 'phone2' | 'dob' | 'site'
const KIND: Record<Key, ContactKind> = { location: 'loc', email: 'mail', phone: 'phone', phone2: 'phone', dob: 'dob', site: 'site' }
const PLACEHOLDER: Record<Key, string> = {
  location: 'Location', email: 'Email', phone: 'Phone', phone2: 'Secondary phone', dob: 'Date of birth', site: 'Website',
}

/**
 * The contact line under the name (`head`) or in the banner strip (`strip`).
 * Until something is filled in, placeholders show what goes here. After that only the filled
 * details are listed, so the line takes the same room as in the PDF.
 */
export function contactSlots(doc: CvDocument, variant: 'head' | 'strip'): ContactSlot[] {
  const { content: c, settings: s } = doc
  const value = (k: Key) => {
    if (k === 'location' || k === 'site') return c[k] || ''
    const v = k === 'dob' ? formatDob(s, c.dob) : c[k]
    return v && isContactShown(s, k) ? v : ''
  }
  const slot = (k: Key): ContactSlot => {
    const text = value(k)
    return { key: k, text, placeholder: text ? '' : PLACEHOLDER[k], kind: KIND[k] }
  }
  const optional = (k: Key) => (value(k) ? [slot(k)] : [])

  const keys: (Key | 'phone2?' | 'dob?')[] = variant === 'head'
    ? ['location', 'email', 'phone', 'phone2?', 'dob?', 'site']
    : ['email', 'phone', 'phone2?', 'location', 'dob?', 'site']
  const base = keys.flatMap((k) => (k.endsWith('?') ? optional(k.slice(0, -1) as Key) : [slot(k as Key)]))
  const social = socialLinks(c).map<ContactSlot>((q) => ({ key: 'soc:' + q.id, text: q.text, placeholder: '', kind: 'soc' }))
  const all = [...base, ...social]
  const filled = all.filter((q) => q.text)
  return filled.length ? filled : all
}
