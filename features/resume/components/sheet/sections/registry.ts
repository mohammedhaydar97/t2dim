import type { ComponentType } from 'react'
import type { SectionKind } from '../../../model/catalog'
import { EducationSection } from './education'
import { JobsSection } from './jobs'
import { InlineListSection, LanguagesSection, ListSection, ProfileSection, SkillsSection, SocialSection } from './simple'
import type { SectionBodyProps } from './types'

/**
 * One renderer per section kind. A new kind of section is a catalog entry
 * plus a renderer here; the sheet, drag and drop and tools need no change.
 */
export const SECTION_RENDERERS: Record<SectionKind, { Body: ComponentType<SectionBodyProps>; headingGap: number }> = {
  profile: { Body: ProfileSection, headingGap: 8 },
  jobs: { Body: JobsSection, headingGap: 10 },
  education: { Body: EducationSection, headingGap: 10 },
  skills: { Body: SkillsSection, headingGap: 10 },
  inline: { Body: InlineListSection, headingGap: 10 },
  languages: { Body: LanguagesSection, headingGap: 10 },
  social: { Body: SocialSection, headingGap: 10 },
  list: { Body: ListSection, headingGap: 10 },
}
