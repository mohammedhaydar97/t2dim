import { SOCIAL_CATALOG } from './catalog'
import type { CvContent, CvDocument, CvSettings, Education, Job } from '../schema'

const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** Non-empty trimmed lines, with any leading bullet character removed. */
export const splitLines = (text: string | undefined) =>
  String(text || '').split('\n').map((x) => x.trim()).filter(Boolean).map((x) => x.replace(/^[-•*]\s*/, ''))

export const splitSkills = (text: string | undefined) =>
  String(text || '').split(',').map((x) => x.trim()).filter(Boolean)

/** "Austin, TX, USA": a job's city, state and country, whichever are filled in. */
export const placeOf = (j: { location: string; state: string; country: string }) =>
  [j.location, j.state, j.country].map((x) => x.trim()).filter(Boolean).join(', ')

export function formatDate(s: CvSettings, y: number, mo: number, d: number) {
  const pad = (n: number) => String(n).padStart(2, '0')
  const named = s.dMonthName !== false
  const month = named ? EN_MONTHS[mo - 1] : pad(mo)
  const sep = named ? ' ' : (s.dSep ?? '/')
  const day = d ? (named ? String(d) : pad(d)) : ''
  const parts = s.dFmt === 'ymd' ? [y, month, day] : s.dFmt === 'mdy' ? [month, day, y] : [day, month, y]
  return parts.filter(Boolean).join(sep)
}

/** "2022-03" → formatted month, anything else is returned as typed. */
export function formatMonth(s: CvSettings, v: string) {
  const m = /^(\d{4})-(\d{2})$/.exec(String(v || ''))
  return m ? formatDate(s, Number(m[1]), Number(m[2]), 0) : String(v || '')
}

export function formatDob(s: CvSettings, iso: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''))
  return m ? formatDate(s, Number(m[1]), Number(m[2]), Number(m[3])) : ''
}

/** "start – end" for a job or an education entry, honouring its date settings. */
export function dateRangeText(s: CvSettings, x: Job | Education) {
  const one = (v: string) => (x.hideMonth ? v.slice(0, 4) : formatMonth(s, v))
  const a = one(x.start)
  const b = x.hideEnd ? '' : x.current ? 'Present' : one(x.end)
  if (!a && !b) return x.dates || ''
  return [a, b].filter(Boolean).join(' – ')
}

export const employmentLabel = (x: Job) => ({ full: 'Full-time', part: 'Part-time', contract: 'Contract' } as Record<string, string>)[x.empType] || ''
export const workTypeLabel = (x: Job) => ({ onsite: 'On-site', hybrid: 'Hybrid', remote: 'Remote' } as Record<string, string>)[x.workType] || ''

export const hasJobContent = (x: Job) => !!(x.role || x.company || x.desc || x.bullets)

const BULLET_CHARS: Record<string, string> = { disc: '\u2022', dash: '-', star: '*', arrow: '\u203a', square: '\u25aa' }

/** The bullet character used in plain-text and Word exports. */
export function bulletChar(s: CvSettings) {
  if (s.bulletStyle === 'custom') return String(s.bulletCustom || '').trim().slice(0, 2) || '\u2022'
  return BULLET_CHARS[s.bulletStyle] || BULLET_CHARS.disc
}

/** The CSS list-style-type matching the bullet setting. */
export function listStyleCss(s: CvSettings) {
  const map: Record<string, string> = { dash: '"-  "', star: '"*  "', arrow: '"\u203a  "', square: 'square' }
  if (s.bulletStyle === 'custom') {
    const u = String(s.bulletCustom || '').trim().slice(0, 2).replace(/["\\]/g, '')
    return u ? `"${u}  "` : 'disc'
  }
  return map[s.bulletStyle] || 'disc'
}

/** phone2 and dob are opt-in, everything else shows unless switched off. */
export function isContactShown(s: CvSettings, key: string) {
  return key === 'phone2' || key === 'dob' ? !!s.cshow[key] : s.cshow[key] !== false
}

export function contactValues(doc: CvDocument) {
  const { content: c, settings: s } = doc
  return [
    c.location,
    isContactShown(s, 'email') && c.email,
    isContactShown(s, 'phone') && c.phone,
    isContactShown(s, 'phone2') && c.phone2,
    isContactShown(s, 'dob') && formatDob(s, c.dob),
    c.site,
  ].filter(Boolean) as string[]
}

export function socialLinks(c: CvContent) {
  const out: { id: string; label: string; text: string }[] = []
  for (const group of SOCIAL_CATALOG) {
    for (const item of group.items) {
      const e = c.soc[item.id]
      if (e?.on && String(e.url || '').trim()) {
        out.push({ id: item.id, label: item.label, text: String(e.url).trim().replace(/^https?:\/\//, '') })
      }
    }
  }
  return out
}

export const todayText = () => {
  const d = new Date()
  const p2 = (n: number) => String(n).padStart(2, '0')
  return `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`
}
