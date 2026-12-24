import { z } from 'zod'

/** The details you type again and again: used to fill new CVs and applications. */
export const ProfileSchema = z.object({
  name: z.string().max(80).default(''),
  phone: z.string().max(40).default(''),
  email: z.string().max(120).default(''),
  location: z.string().max(120).default(''),
  /** A square JPEG data URL, put on every new CV. */
  photo: z.string().max(200_000).default(''),
})

export type Profile = z.infer<typeof ProfileSchema>
export const EMPTY_PROFILE: Profile = { name: '', phone: '', email: '', location: '', photo: '' }
