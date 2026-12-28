import type { Column, EntryKey, JobsKey, SectionId } from '../model/catalog'
import { isBlankEntry } from '../model/entries'
import type { Profile } from '@/features/profile/schema'
import { newEducation, newJob, withBlankContent, withSampleContent } from '../model/defaults'
import { withProfile } from '../model/profile'
import { columnCount, hiddenSections, sectionGroup, sectionOrder, sectionPlacement, seedSection } from '../model/layout'
import { formatPhone, parsePhone } from '../model/phone'
import type { CvContent, CvDocument, CvLayout, CvSettings, Education, Job } from '../schema'
import type { Commit } from './use-cv-history'

/** True when applying `patch` to `obj` would change nothing. */
const unchanged = <T extends object>(obj: T, patch: Partial<T>) =>
  (Object.keys(patch) as (keyof T)[]).every((k) => Object.is(obj[k], patch[k]))

type AnyEntry = Job | Education

/**
 * Every edit the studio can make, as plain functions over the document.
 * Components call these; none of them touch the document directly.
 */
export function createStudioActions(commit: Commit, getDoc: () => CvDocument) {
  const setContent = (p: Partial<CvContent>, key?: string) =>
    commit((d) => (unchanged(d.content, p) ? d : { ...d, content: { ...d.content, ...p } }), key)
  const setLayout = (p: Partial<CvLayout>, key?: string) =>
    commit((d) => (unchanged(d.layout, p) ? d : { ...d, layout: { ...d.layout, ...p } }), key)
  const setSettings = (p: Partial<CvSettings>, key?: string) =>
    commit((d) => (unchanged(d.settings, p) ? d : { ...d, settings: { ...d.settings, ...p } }), key)

  const listOf = (d: CvDocument, key: EntryKey) => d.content[key] as AnyEntry[]
  const putList = (d: CvDocument, key: EntryKey, list: AnyEntry[]): CvDocument => ({ ...d, content: { ...d.content, [key]: list } })
  const blankFor = (key: EntryKey): AnyEntry => (key === 'edu' ? newEducation() : newJob())

  const updateEntry = (key: EntryKey, id: string, patch: Partial<Job> & Partial<Education>) =>
    commit((d) => {
      const list = listOf(d, key)
      const i = list.findIndex((x) => x.id === id)
      if (i < 0 || unchanged(list[i], patch as Partial<AnyEntry>)) return d
      const next = list.slice()
      next[i] = { ...list[i], ...patch } as AnyEntry
      return putList(d, key, next)
    })

  const setHidden = (id: SectionId, hidden: boolean) =>
    commit((d) => {
      const next = { ...d, layout: { ...d.layout, off: { ...hiddenSections(d), [id]: hidden } } }
      return hidden ? next : { ...next, content: seedSection(next, id) }
    })

  return {
    setContent,
    setTitle: (title: string) => commit((d) => (d.title === title ? d : { ...d, title }), 'title'),
    setLayout,
    setSettings,
    getDoc,

    toggleSetting: (key: keyof CvSettings) => {
      const v = getDoc().settings[key]
      if (typeof v === 'boolean') setSettings({ [key]: !v } as Partial<CvSettings>)
    },

    // Entries (experience, volunteering, education)
    updateJob: (key: JobsKey, id: string, patch: Partial<Job>) => updateEntry(key, id, patch),
    updateEducation: (id: string, patch: Partial<Education>) => updateEntry('edu', id, patch),
    appendEntry: (key: EntryKey) =>
      commit((d) => (listOf(d, key).some(isBlankEntry) ? d : putList(d, key, [...listOf(d, key), blankFor(key)]))),
    insertEntryAfter: (key: EntryKey, index: number) =>
      commit((d) => {
        if (listOf(d, key).some(isBlankEntry)) return d
        const a = listOf(d, key).slice()
        a.splice(index + 1, 0, blankFor(key))
        return putList(d, key, a)
      }),
    moveEntry: (key: EntryKey, index: number, delta: -1 | 1) =>
      commit((d) => {
        const a = listOf(d, key).slice()
        const j = index + delta
        if (j < 0 || j >= a.length) return d
        ;[a[index], a[j]] = [a[j], a[index]]
        return putList(d, key, a)
      }),
    removeEntry: (key: EntryKey, index: number) => commit((d) => putList(d, key, listOf(d, key).filter((_, j) => j !== index))),
    reorderEntry: (key: EntryKey, fromId: string, toId: string, after: boolean) =>
      commit((d) => {
        const list = listOf(d, key)
        const from = list.findIndex((q) => q.id === fromId)
        if (from < 0 || fromId === toId) return d
        const a = list.slice()
        const [m] = a.splice(from, 1)
        const to = a.findIndex((q) => q.id === toId)
        a.splice(after ? to + 1 : to, 0, m)
        return putList(d, key, a)
      }),

    // Sections
    setHidden,
    renameSection: (id: SectionId, name: string) =>
      commit((d) => (d.layout.names[id] === name ? d : { ...d, layout: { ...d.layout, names: { ...d.layout.names, [id]: name } } })),
    moveSection: (id: SectionId, delta: -1 | 1) =>
      commit((d) => {
        const g = sectionGroup(d, hiddenSections(d), id)
        const j = g.indexOf(id) + delta
        if (j < 0 || j >= g.length) return d
        const o = sectionOrder(d.layout)
        const a = o.indexOf(id)
        const b = o.indexOf(g[j])
        o[a] = g[j]
        o[b] = id
        return { ...d, layout: { ...d.layout, order: o } }
      }),
    swapColumn: (id: SectionId) =>
      commit((d) => {
        const pl = sectionPlacement(d)
        return { ...d, layout: { ...d.layout, place: { ...pl, [id]: pl[id] === 'side' ? 'main' : 'side' } } }
      }),
    setColumn: (id: SectionId, col: Column) =>
      commit((d) => ({ ...d, layout: { ...d.layout, place: { ...sectionPlacement(d), [id]: col } } })),
    /** Drops a dragged section into a column (before `beforeId`) or hides it. */
    dropSection: (id: SectionId, target: Column | 'hidden', beforeId: SectionId | '', after: boolean) =>
      commit((d) => {
        const off = hiddenSections(d)
        if (target === 'hidden') return { ...d, layout: { ...d.layout, off: { ...off, [id]: true } } }
        let next: CvDocument = d
        if (off[id]) {
          next = { ...next, layout: { ...next.layout, off: { ...off, [id]: false } } }
          next = { ...next, content: seedSection(next, id) }
        }
        const o = sectionOrder(next.layout).filter((x) => x !== id)
        let i = beforeId ? o.indexOf(beforeId) : -1
        if (i >= 0 && after) i++
        if (i >= 0) o.splice(i, 0, id)
        else o.push(id)
        const place = columnCount(next) === 1 ? next.layout.place : { ...sectionPlacement(next), [id]: target }
        return { ...next, layout: { ...next.layout, order: o, place } }
      }),

    /** Formatting of a single-line text. Empty removes it. */
    setFormat: (key: string, markup: string) =>
      commit((d) => {
        if ((d.content.fmt[key] || '') === markup) return d
        const fmt = { ...d.content.fmt, [key]: markup }
        if (!markup) delete fmt[key]
        return { ...d, content: { ...d.content, fmt } }
      }),

    // Text lists
    setListText: (id: SectionId, text: string) =>
      commit((d) => (d.content.lists[id] === text ? d : { ...d, content: { ...d.content, lists: { ...d.content.lists, [id]: text } } })),
    setSocial: (id: string, patch: Partial<{ on: boolean; url: string }>) =>
      commit((d) => {
        const cur = d.content.soc[id] || { on: false, url: '' }
        return { ...d, content: { ...d.content, soc: { ...d.content.soc, [id]: { ...cur, ...patch } } } }
      }),

    // Contact
    setPhone: (raw: string) => {
      const r = parsePhone(raw, getDoc().content.phoneCc)
      setContent({ phone: r.phone, phoneCc: r.cc, phoneNat: r.nat })
    },
    setPhoneCountry: (cc: string) => setContent({ phoneCc: cc, phone: formatPhone(cc, getDoc().content.phoneNat) }),
    /** Saves the Contact Settings dialog as one undo step. */
    saveContacts: (content: Partial<CvContent>, cshow: CvSettings['cshow']) =>
      commit((d) => ({ ...d, content: { ...d.content, ...content }, settings: { ...d.settings, cshow } })),

    // Whole document
    loadSample: () => commit(withSampleContent),
    startBlank: (profile: Profile) => commit((d) => withProfile(withBlankContent(d), profile)),
    /** Fills name, phone, email and location from the dashboard profile. */
    applyProfile: (profile: Profile) => commit((d) => withProfile(d, profile)),
    applyPreset: (patch: Partial<CvLayout>) => commit((d) => ({ ...d, layout: { ...d.layout, ...patch } })),
  }
}

export type StudioActions = ReturnType<typeof createStudioActions>
