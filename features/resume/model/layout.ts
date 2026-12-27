import {
  ALL_SECTIONS, DEFAULT_PLACE, DEFAULT_SECTION_NAMES, LIST_SECTIONS, isListSection, isSectionId,
  type Column, type SectionId,
} from './catalog'
import { supportsTwoColumns } from './catalog'
import { hasJobContent, socialLinks, splitLines, splitSkills } from './format'
import { newEducation, newJob } from './defaults'
import type { CvDocument, CvLayout } from '../schema'

export type HiddenMap = Record<SectionId, boolean>

/** The saved order, with any section it does not mention added. */
export function sectionOrder(layout: CvLayout): SectionId[] {
  const o = layout.order.filter(isSectionId)
  for (const id of ALL_SECTIONS) {
    if (o.includes(id)) continue
    if (id === 'volunteering' && o.includes('experience')) o.splice(o.indexOf('experience') + 1, 0, id)
    else o.push(id)
  }
  return o
}

export function sectionPlacement(doc: CvDocument): Record<SectionId, Column> {
  const banner = doc.settings.tpl === 'banner' ? { volunteering: 'side', education: 'side' } as const : {}
  return { ...DEFAULT_PLACE, ...banner, ...(doc.layout.place as Partial<Record<SectionId, Column>>) }
}

export function sectionName(layout: CvLayout, id: SectionId) {
  const n = layout.names[id]
  return n != null && String(n).trim() ? String(n).trim() : DEFAULT_SECTION_NAMES[id]
}

export function sectionHasContent(doc: CvDocument): HiddenMap {
  const c = doc.content
  const map = {
    profile: !!c.summary.trim(),
    experience: c.exp.some(hasJobContent),
    volunteering: c.vol.some(hasJobContent),
    education: c.edu.some((x) => x.degree || x.school),
    skills: splitSkills(c.skills).length > 0,
    languages: splitLines(c.langs).length > 0,
    social: socialLinks(c).length > 0,
  } as HiddenMap
  for (const id of LIST_SECTIONS) map[id] = !!String(c.lists[id] || '').trim()
  // The two skills sections are standard: once a CV has them they stay on the sheet, even while empty.
  map.technical = c.lists.technical !== undefined
  map.softskills = c.lists.softskills !== undefined
  return map
}

/** Which sections are switched off. With no saved choice, empty ones are. */
export function hiddenSections(doc: CvDocument): HiddenMap {
  const has = sectionHasContent(doc)
  const saved = doc.layout.off
  const off = {} as HiddenMap
  for (const id of ALL_SECTIONS) {
    if (saved && saved[id] !== undefined) off[id] = saved[id]
    else if (saved && !isListSection(id)) off[id] = false
    else off[id] = !has[id]
  }
  return off
}

/**
 * Sections drawn on the sheet, in order. Social links render in the contact
 * line, and the banner template shows the profile inside its header.
 */
export function visibleSections(doc: CvDocument, off: HiddenMap) {
  const banner = doc.settings.tpl === 'banner'
  return sectionOrder(doc.layout).filter((id) => !off[id] && id !== 'social' && !(banner && id === 'profile'))
}

/** Sections the person can add back from the Layout > Body panel. */
export function addableSections(doc: CvDocument, off: HiddenMap) {
  const banner = doc.settings.tpl === 'banner'
  return sectionOrder(doc.layout).filter((id) => off[id] && id !== 'social' && !(banner && id === 'profile'))
}

/** Columns the CV really has: the saved choice, unless the template only has one. */
export const columnCount = (doc: CvDocument): 1 | 2 => (supportsTwoColumns(doc.settings.tpl) ? doc.layout.cols : 1)

/** Sections that move together with `id` (its column, or everything in one column). */
export function sectionGroup(doc: CvDocument, off: HiddenMap, id: SectionId) {
  const place = sectionPlacement(doc)
  const one = columnCount(doc) === 1
  return visibleSections(doc, off).filter((x) => one || (place[x] === 'side') === (place[id] === 'side'))
}

/** Gives a section a first empty entry when it is switched back on. */
export function seedSection(doc: CvDocument, id: SectionId): CvDocument['content'] {
  const c = doc.content
  if (id === 'experience' && !c.exp.length) return { ...c, exp: [newJob()] }
  if (id === 'volunteering' && !c.vol.length) return { ...c, vol: [newJob()] }
  if (id === 'education' && !c.edu.length) return { ...c, edu: [newEducation()] }
  if (isListSection(id) && !String(c.lists[id] || '').trim()) return { ...c, lists: { ...c.lists, [id]: 'Add an item' } }
  return c
}
