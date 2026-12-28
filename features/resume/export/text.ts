import { isListSection } from '../model/catalog'
import {
  bulletChar, contactValues, employmentLabel, hasJobContent, dateRangeText, placeOf, socialLinks, splitLines, splitSkills, workTypeLabel,
} from '../model/format'
import { plain as stripMarkup } from '../model/richtext'
import { sectionName, sectionOrder, type HiddenMap } from '../model/layout'
import type { CvDocument } from '../schema'

/** The whole CV as plain text, for pasting into forms and emails. */
export function toPlainText(doc: CvDocument) {
  const { content: c, settings: s, layout } = doc
  const out: string[] = []
  const add = (...a: (string | false | undefined)[]) => a.forEach((q) => { if (q) out.push(q) })
  add(c.name, c.title, contactValues(doc).join(' | '))
  const head = (id: Parameters<typeof sectionName>[1]) => { out.push(''); out.push(sectionName(layout, id).toUpperCase()) }

  for (const id of sectionOrder(layout)) {
    if (id === 'profile') {
      if (!stripMarkup(c.summary).trim()) continue
      head(id); add(stripMarkup(c.summary).trim())
    } else if (id === 'experience' || id === 'volunteering') {
      const xs = (id === 'experience' ? c.exp : c.vol).filter(hasJobContent)
      if (!xs.length) continue
      head(id)
      for (const x of xs) {
        out.push('')
        const dates = dateRangeText(s, x)
        add([x.role, x.company, placeOf(x), employmentLabel(x), workTypeLabel(x)].filter(Boolean).join(', ') + (dates ? ` (${dates})` : ''))
        if ((x.contactName || x.contactInfo)) add('Contact: ' + [x.contactName, x.contactInfo].filter(Boolean).join(' | '))
        if (stripMarkup(x.desc).trim()) add(stripMarkup(x.desc).trim())
        const bl = splitLines(stripMarkup(x.bullets))
        if (bl.length && x.listTitle && s.labels !== false) add(x.listTitle + ':')
        bl.forEach((l) => add(bulletChar(s) + ' ' + l))
      }
    } else if (id === 'education') {
      const xs = c.edu.filter((x) => x.degree || x.school)
      if (!xs.length) continue
      head(id)
      xs.forEach((x) => add([x.degree, x.school].filter(Boolean).join(', ') + (dateRangeText(s, x) ? ` (${dateRangeText(s, x)})` : '') + (x.gpa ? `, GPA: ${x.gpa}` : '')))
    } else if (id === 'skills') {
      const k = splitSkills(stripMarkup(c.skills))
      if (!k.length) continue
      head(id); add(k.join(', '))
    } else if (id === 'languages') {
      const l = splitLines(stripMarkup(c.langs))
      if (!l.length) continue
      head(id); l.forEach((q) => add(q))
    } else if (id === 'social') {
      const so = socialLinks(c)
      if (!so.length) continue
      head(id); so.forEach((q) => add(`${q.label}: ${q.text}`))
    } else if (isListSection(id)) {
      const l = splitLines(c.lists[id] ? stripMarkup(c.lists[id]) : '')
      if (!l.length) continue
      head(id); l.forEach((q) => add(q))
    }
  }
  return out.join('\n').replace(/^\n+/, '')
}

/** The visible CV formatted with WhatsApp's *bold* and _italic_ markup. */
export function toWhatsAppText(doc: CvDocument, off: HiddenMap) {
  const { content: c, settings: s, layout } = doc
  const plain = (x: string) => String(x || '').replace(/[*_~`]/g, '').trim()
  const blocks: string[] = []
  const bullet = bulletChar(s)

  const header: string[] = []
  if (c.name) header.push(`*${plain(c.name)}*`)
  if (c.title) header.push(`_${plain(c.title)}_`)
  const contact = contactValues(doc).join(' | ')
  if (contact) header.push(contact)
  if (header.length) blocks.push(header.join('\n'))

  for (const id of sectionOrder(layout)) {
    if (off[id]) continue
    const body: string[] = []
    if (id === 'profile') {
      if (stripMarkup(c.summary).trim()) body.push(stripMarkup(c.summary).trim())
    } else if (id === 'experience' || id === 'volunteering') {
      for (const x of (id === 'experience' ? c.exp : c.vol).filter(hasJobContent)) {
        const g: string[] = [`*${plain(x.role)}*` + (x.company ? ' — ' + x.company : '')]
        const meta = [dateRangeText(s, x), placeOf(x), employmentLabel(x), workTypeLabel(x)].filter(Boolean).join(' | ')
        if (meta) g.push(`_${meta}_`)
        if (stripMarkup(x.desc).trim()) g.push(stripMarkup(x.desc).trim())
        const bl = splitLines(stripMarkup(x.bullets))
        if (bl.length && x.listTitle && s.labels !== false) g.push(`_${plain(x.listTitle)}:_`)
        bl.forEach((l) => g.push(`${bullet} ${l}`))
        if ((x.contactName || x.contactInfo)) g.push('_Contact:_ ' + [x.contactName, x.contactInfo].filter(Boolean).join(' | '))
        body.push(g.join('\n'))
      }
    } else if (id === 'education') {
      c.edu.filter((x) => x.degree || x.school).forEach((x) =>
        body.push(`*${plain(x.degree)}*` + (x.school ? ' — ' + x.school : '') + (dateRangeText(s, x) ? `\n_${dateRangeText(s, x)}_` : '') + (x.gpa ? `\nGPA: ${x.gpa}` : '')))
    } else if (id === 'skills') {
      const k = splitSkills(stripMarkup(c.skills))
      if (k.length) body.push(k.join(' · '))
    } else if (id === 'languages') {
      const l = splitLines(stripMarkup(c.langs))
      if (l.length) body.push(l.map((q) => `${bullet} ${q}`).join('\n'))
    } else if (id === 'social') {
      const so = socialLinks(c)
      if (so.length) body.push(so.map((q) => `${bullet} ${q.label}: ${q.text}`).join('\n'))
    } else if (isListSection(id)) {
      const l = splitLines(c.lists[id] ? stripMarkup(c.lists[id]) : '')
      if (l.length) body.push(l.map((q) => `${bullet} ${q}`).join('\n'))
    }
    if (body.length) blocks.push(`*${plain(sectionName(layout, id)).toUpperCase()}*\n${body.join('\n\n')}`)
  }
  return blocks.join('\n\n')
}
