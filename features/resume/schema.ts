import { z } from 'zod'

// Single source of truth for the CV document: validates backend responses,
// server-action input and drafts kept in memory. Every field has a
// default, so older or partial documents still load.

const str = () => z.string().default('')
const flag = (d: boolean) => z.boolean().default(d)
const step = () => z.number().min(0).max(6).default(3)

export const JobSchema = z.object({
  id: z.string(),
  role: str(),
  company: str(),
  start: str(),
  end: str(),
  current: flag(false),
  hideEnd: flag(false),
  hideMonth: flag(false),
  desc: str(),
  listTitle: z.string().default('Achievements / Tasks'),
  bullets: str(),
  contactName: str(),
  contactInfo: str(),
  /** The city. The state is in `state`. */
  location: str(),
  state: str(),
  country: str(),
  workType: z.enum(['', 'onsite', 'hybrid', 'remote']).default(''),
  empType: z.enum(['', 'full', 'part', 'contract']).default(''),
  /** Free-text dates from older documents, used when start/end are empty. */
  dates: str(),
})

export const EducationSchema = z.object({
  id: z.string(),
  degree: str(),
  school: str(),
  /** Grade, as typed (for example "3.8 / 4.0"). */
  gpa: str(),
  start: str(),
  end: str(),
  current: flag(false),
  hideEnd: flag(false),
  hideMonth: flag(false),
  /** Free-text dates from older documents, used when start/end are empty. */
  dates: str(),
}).transform((e) => {
  // Older documents typed years as text ("2015 – 2019"): turn those into picker values.
  const m = !e.start && !e.end && /^(\d{4})\s*[–-]\s*(\d{4})$/.exec(e.dates.trim())
  return m ? { ...e, start: `${m[1]}-01`, end: `${m[2]}-01`, hideMonth: true, dates: '' } : e
})

const SocialLinkSchema = z.object({ on: flag(false), url: str() })

export const ContentSchema = z.object({
  name: str(),
  title: str(),
  email: str(),
  phone: str(),
  phoneCc: z.string().default('US'),
  phoneNat: str(),
  phone2: str(),
  location: str(),
  country: str(),
  city: str(),
  address: str(),
  dob: str(),
  site: str(),
  summary: str(),
  /** Formatting of single-line texts (names, titles, headings), by field. See components/controls/field.tsx. */
  fmt: z.record(z.string(), z.string()).default({}),
  /** Square JPEG data URL, cropped client-side to 320px. */
  photo: str(),
  exp: z.array(JobSchema).default([]),
  vol: z.array(JobSchema).default([]),
  edu: z.array(EducationSchema).default([]),
  /** Comma separated. */
  skills: str(),
  /** One per line. */
  langs: str(),
  /** Newline separated items for the generic list sections. */
  lists: z.record(z.string(), z.string()).default({}),
  soc: z.record(z.string(), SocialLinkSchema).default({}),
})

export const LayoutSchema = z.object({
  order: z.array(z.string()).default([]),
  place: z.record(z.string(), z.enum(['main', 'side'])).default({}),
  /** Hidden sections. null means "hide whatever is empty". */
  off: z.record(z.string(), z.boolean()).nullable().default(null),
  names: z.record(z.string(), z.string()).default({}),
  cols: z.union([z.literal(1), z.literal(2)]).default(2),
  gap: z.number().min(16).max(120).default(72),
  /** Space between sections in px. Unset follows Content Spacing. */
  secGap: z.number().min(0).max(80).optional(),
})

export const SettingsSchema = z.object({
  tpl: z.enum(['banner', 'sidebar', 'classic']).default('classic'),
  dir: z.enum(['ltr', 'rtl']).default('ltr'),
  font: str(),
  pshape: z.enum(['round', 'square']).default('round'),
  zoom: z.number().min(0.5).max(1.25).default(1),
  dFmt: z.enum(['dmy', 'mdy', 'ymd']).default('dmy'),
  dSep: z.string().default('/'),
  dMonthName: flag(true),
  bulletStyle: z.enum(['disc', 'dash', 'star', 'arrow', 'square', 'custom']).default('disc'),
  bulletCustom: str(),
  fsPx: z.number().min(8).max(24).default(13),
  wsVal: step(),
  lsVal: step(),
  docSize: z.enum(['a4', 'letter']).default('a4'),
  spCustom: flag(false),
  spVal: step(),
  mgCustom: flag(false),
  mgVal: step(),
  labels: flag(true),
  hPhoto: flag(true),
  hTitle: flag(true),
  fDate: flag(false),
  fPage: flag(true),
  fFmt: z.enum(['short', 'long']).default('short'),
  /** Which contact fields are shown on the CV. */
  cshow: z.record(z.string(), z.boolean()).default({}),
})

export const CvDocumentSchema = z.object({
  version: z.literal(1).default(1),
  /** The CV's own name (not the person's). Required before it can be saved or downloaded. */
  title: z.string().max(60).default(''),
  content: ContentSchema.prefault({}),
  layout: LayoutSchema.prefault({}),
  settings: SettingsSchema.prefault({}),
}).transform((d) => {
  // Older documents had a single "Skills" section. Move it to Technical Skills
  // once, i.e. only while neither of the two newer sections has ever existed.
  const { content: c, layout: l } = d
  if (!c.skills.trim() || c.lists.technical !== undefined || c.lists.softskills !== undefined) return d
  const items = c.skills.split(',').map((x) => x.trim()).filter(Boolean)
  const order = l.order.filter((id) => id !== 'technical' && id !== 'softskills')
  const at = order.indexOf('skills')
  if (at >= 0) order.splice(at, 0, 'technical', 'softskills')
  return {
    ...d,
    content: { ...c, skills: '', lists: { ...c.lists, technical: items.join('\n'), softskills: '' } },
    layout: { ...l, order, off: l.off && { ...l.off, skills: true, technical: false, softskills: false } },
  }
})

export type Job = z.infer<typeof JobSchema>
export type Education = z.infer<typeof EducationSchema>
export type CvContent = z.infer<typeof ContentSchema>
export type CvLayout = z.infer<typeof LayoutSchema>
export type CvSettings = z.infer<typeof SettingsSchema>
export type CvDocument = z.infer<typeof CvDocumentSchema>

/** A resume as stored by the backend. */
export const ResumeSchema = z.object({
  id: z.string(),
  title: z.string().default('Untitled CV'),
  data: CvDocumentSchema.prefault({}),
  updatedAt: z.string().optional(),
})

export const ResumeInputSchema = ResumeSchema.pick({ title: true, data: true })

export type Resume = z.infer<typeof ResumeSchema>
export type ResumeInput = z.infer<typeof ResumeInputSchema>
