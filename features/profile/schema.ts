import { CvDocumentSchema, type CvDocument } from '@/features/resume/schema'
import { withBlankContent, sampleDocument } from '@/features/resume/model/defaults'

/**
 * The profile is a CV: you fill it in CV Studio, exactly like a resume, and every new CV starts as a copy of it.
 * It uses the CV's own schema, so nothing is lost or translated between the two.
 */
export const ProfileSchema = CvDocumentSchema
export type Profile = CvDocument

/** An empty profile: the default layout with blank content, ready to fill. */
export const emptyProfile = (): Profile => ({ ...withBlankContent(sampleDocument()), title: '' })
