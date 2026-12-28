import { isListSection } from '../model/catalog'
import {
  bulletChar, contactValues, employmentLabel, hasJobContent, dateRangeText, placeOf, socialLinks, splitLines, splitSkills, workTypeLabel,
} from '../model/format'
import { plain } from '../model/richtext'
import { sectionName, sectionOrder } from '../model/layout'
import type { CvDocument } from '../schema'
import { zipBlob } from './zip'
import { downloadBlob, fileBaseName } from './download'

type RunOpts = { b?: boolean; color?: string; sz?: number; rule?: boolean; before?: number; after?: number; ind?: boolean }

const esc = (t: unknown) =>
  String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')

/** Builds a Word document from the CV (WordprocessingML, no dependencies). */
export function buildDocx(doc: CvDocument): Blob {
  const { content: c, settings: s, layout } = doc
  const font = s.font || (s.tpl === 'classic' ? 'Georgia' : 'Calibri')
  const rtl = s.dir === 'rtl'
  const bullet = bulletChar(s)

  const run = (t: string, o: RunOpts) =>
    `<w:r><w:rPr><w:rFonts w:ascii="${esc(font)}" w:hAnsi="${esc(font)}" w:cs="${esc(font)}"/>` +
    (o.b ? '<w:b/>' : '') + (o.color ? `<w:color w:val="${o.color}"/>` : '') + `<w:sz w:val="${o.sz || 21}"/>` +
    (rtl ? '<w:rtl/>' : '') + `</w:rPr><w:t xml:space="preserve">${esc(t)}</w:t></w:r>`
  const para = (t: string, o: RunOpts = {}) =>
    '<w:p><w:pPr>' +
    (o.rule ? '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="2B2F36"/></w:pBdr>' : '') +
    (rtl ? '<w:bidi/>' : '') +
    `<w:spacing w:before="${o.before || 0}" w:after="${o.after ?? 60}"/>` +
    (o.ind ? '<w:ind w:left="360" w:hanging="220"/>' : '') + '</w:pPr>' + (t ? run(t, o) : '') + '</w:p>'

  const body: string[] = []
  body.push(para(c.name || 'Your name', { b: true, sz: 48, after: 20 }))
  if (c.title) body.push(para(c.title, { sz: 28, color: '3D4450', after: 40 }))
  const contact = contactValues(doc).join('  |  ')
  if (contact) body.push(para(contact, { sz: 20, color: '3D4450', after: 120 }))
  const head = (t: string) => body.push(para(t.toUpperCase(), { b: true, sz: 22, rule: true, before: 240, after: 100 }))

  for (const id of sectionOrder(layout)) {
    const name = sectionName(layout, id)
    if (id === 'profile') {
      if (!plain(c.summary).trim()) continue
      head(name); splitLines(plain(c.summary)).forEach((l) => body.push(para(l)))
    } else if (id === 'experience' || id === 'volunteering') {
      const xs = (id === 'experience' ? c.exp : c.vol).filter(hasJobContent)
      if (!xs.length) continue
      head(name)
      for (const x of xs) {
        body.push(para(x.role, { b: true, sz: 23, before: 100, after: 0 }))
        body.push(para([x.company, dateRangeText(s, x), placeOf(x), employmentLabel(x), workTypeLabel(x)].filter(Boolean).join('  |  '), { color: '4B5563', after: 40 }))
        if ((x.contactName || x.contactInfo)) {
          body.push(para('Contact: ' + [x.contactName, x.contactInfo].filter(Boolean).join(' | '), { color: '4B5563', after: 40 }))
        }
        if (plain(x.desc).trim()) body.push(para(plain(x.desc).trim(), { after: 40 }))
        const bl = splitLines(plain(x.bullets))
        if (bl.length && x.listTitle && s.labels !== false) body.push(para(x.listTitle, { b: true, after: 20 }))
        bl.forEach((l) => body.push(para(`${bullet}  ${l}`, { ind: true, after: 20 })))
      }
    } else if (id === 'education') {
      const xs = c.edu.filter((x) => x.degree || x.school)
      if (!xs.length) continue
      head(name)
      for (const x of xs) {
        body.push(para(x.degree, { b: true, sz: 23, before: 100, after: 0 }))
        body.push(para([x.school, dateRangeText(s, x)].filter(Boolean).join('  |  '), { color: '4B5563', after: x.gpa ? 0 : 40 }))
        if (x.gpa) body.push(para('GPA: ' + x.gpa, { color: '4B5563', after: 40 }))
      }
    } else if (id === 'skills') {
      const k = splitSkills(plain(c.skills))
      if (!k.length) continue
      head(name); body.push(para(k.join(', ')))
    } else if (id === 'languages') {
      const l = splitLines(plain(c.langs))
      if (!l.length) continue
      head(name); l.forEach((x) => body.push(para(x, { after: 20 })))
    } else if (id === 'social') {
      const l = socialLinks(c)
      if (!l.length) continue
      head(name); l.forEach((x) => body.push(para(`${x.label}: ${x.text}`, { after: 20 })))
    } else if (isListSection(id)) {
      const l = splitLines(plain(c.lists[id] || ''))
      if (!l.length) continue
      head(name); l.forEach((x) => body.push(para(`${bullet}  ${x}`, { ind: true, after: 20 })))
    }
  }

  const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
  const page = s.docSize === 'letter' ? 'w:w="12240" w:h="15840"' : 'w:w="11906" w:h="16838"'
  const document = `${H}<w:document xmlns:w="${W}"><w:body>${body.join('')}<w:sectPr><w:pgSz ${page}/>` +
    '<w:pgMar w:top="1000" w:right="1100" w:bottom="1000" w:left="1100" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>'

  return zipBlob([
    ['[Content_Types].xml', `${H}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`],
    ['_rels/.rels', `${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`],
    ['word/document.xml', document],
  ], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
}

export function downloadDocx(doc: CvDocument) {
  downloadBlob(buildDocx(doc), `${fileBaseName(doc.title || doc.content.name)}.docx`)
}
