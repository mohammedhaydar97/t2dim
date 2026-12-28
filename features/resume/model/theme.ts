import { ARABIC_FALLBACK, FONT_CATALOG, type Column, type SectionId, type TemplateId } from './catalog'
import { listStyleCss, todayText } from './format'
import { columnCount, sectionPlacement, visibleSections, type HiddenMap } from './layout'
import type { CvDocument } from '../schema'

const INK = '#2b2f36'
const BANNER_ACCENT = '#a8325e'

type TemplateTokens = {
  font: string; headBg: string; headColor: string; headAlign: 'start' | 'center'; headBorder: string
  headJustify: 'flex-start' | 'center'; headFlex: string; titleColor: string; contactColor: string; photoBorder: string
  bodyDir: 'row' | 'row-reverse'; mainFlex: string; sideFlex: string; sideBg: string; sideColor: string
  sideHead: string; sideRule: string; chipBorder: string; sideSub: string; sideMuted: string
}

/** Each template is a set of tokens. Add a template here and in TEMPLATES. */
export const TEMPLATE_TOKENS: Record<TemplateId, TemplateTokens> = {
  sidebar: {
    font: 'var(--font-cv-inter), system-ui, sans-serif', headBg: '#ffffff', headColor: '#14161a', headAlign: 'start',
    headBorder: '4px solid ' + INK, headJustify: 'flex-start', headFlex: '1 1 0', titleColor: INK, contactColor: '#3d4450',
    photoBorder: INK, bodyDir: 'row-reverse', mainFlex: '1 1 0', sideFlex: '0 0 252px', sideBg: INK, sideColor: '#ffffff',
    sideHead: '#ffffff', sideRule: 'rgba(255,255,255,0.6)', chipBorder: 'rgba(255,255,255,0.7)', sideSub: '#ffffff', sideMuted: '#d9dde3',
  },
  banner: {
    font: 'var(--font-cv-ubuntu), system-ui, sans-serif', headBg: '#727272', headColor: '#ffffff', headAlign: 'start',
    headBorder: 'none', headJustify: 'flex-start', headFlex: '1 1 0', titleColor: '#ffffff', contactColor: '#ffffff',
    photoBorder: BANNER_ACCENT, bodyDir: 'row-reverse', mainFlex: '1.2 1 0', sideFlex: '1 1 0', sideBg: '#ffffff', sideColor: '#1d2430',
    sideHead: BANNER_ACCENT, sideRule: BANNER_ACCENT, chipBorder: '#aab2bd', sideSub: '#1d2430', sideMuted: '#1d2430',
  },
  classic: {
    // A plain one-column résumé: centred name, one contact line, ruled headings (Calibri, as in the university template).
    font: 'Calibri, Carlito, "Segoe UI", Arial, sans-serif', headBg: '#ffffff', headColor: '#000000', headAlign: 'center',
    headBorder: 'none', headJustify: 'center', headFlex: '0 1 auto', titleColor: '#000000', contactColor: '#000000',
    photoBorder: INK, bodyDir: 'row', mainFlex: '1 1 0', sideFlex: '0 0 252px', sideBg: '#f4f4f5', sideColor: '#1d2430',
    sideHead: INK, sideRule: INK, chipBorder: '#aab2bd', sideSub: INK, sideMuted: '#4b5563',
  },
}

const clampStep = (v: number | undefined) => (v == null || Number.isNaN(Number(v)) ? 3 : Math.max(0, Math.min(6, Number(v))))

export function buildTheme(doc: CvDocument, off: HiddenMap) {
  const s = doc.settings
  const banner = s.tpl === 'banner'
  const t = TEMPLATE_TOKENS[s.tpl]
  const custom = FONT_CATALOG.find((f) => f.name === s.font)
  const baseFont = custom ? custom.family : t.font
  const spI = clampStep(s.spVal)
  const marginFactor = s.mgCustom ? 0.4 + 0.2 * clampStep(s.mgVal) : 1
  const fsPx = Math.max(8, Math.min(24, Number(s.fsPx) > 0 ? Number(s.fsPx) : 13))

  const shared = {
    ps: '92px', headPad: '36px 44px 18px', nameSize: '34px', titleSize: '16px', titleW: 500,
    contactsInHead: true, strip: false, mainHead: INK, mainRule: INK, mainSub: INK, mainMuted: '#4b5563',
    hSize: '12.5px', hSpace: '.12em', hBw: '2px', hDisp: 'block', roleColor: 'inherit', orgW: 600, orgSize: '12.5px',
    listColor: 'inherit', bulletColor: 'inherit', lineHeight: 1.5,
  }
  const bannerOverrides = banner ? {
    ps: '130px', headPad: '34px 44px 18px', titleSize: '18px', titleW: 400, contactsInHead: false, strip: true,
    mainHead: BANNER_ACCENT, mainRule: BANNER_ACCENT, mainSub: '#1d2430', mainMuted: '#1d2430', hSize: '16px', hSpace: '0',
    hBw: '3px', hDisp: 'table', roleColor: '#6b6b6b', orgW: 400, orgSize: '14px', listColor: BANNER_ACCENT, bulletColor: BANNER_ACCENT,
  } : {}
  const classic = s.tpl === 'classic'
  const classicOverrides = classic ? {
    // Single-spaced with half-inch sides, as in the Word template.
    ps: '84px', headPad: '30px 48px 6px', lineHeight: 1.25, nameSize: '24px', titleSize: '13px', titleW: 400,
    mainHead: '#000000', mainRule: '#000000', mainSub: '#000000', mainMuted: '#000000', hSize: '12.5px', hSpace: '0', hBw: '1.5px',
    orgW: 700, orgSize: '13px',
  } : {}
  const merged = { ...t, ...shared, ...bannerOverrides, ...classicOverrides }

  return {
    ...merged,
    banner,
    classic,
    marginFactor,
    // A first font, then an Arabic fallback, then the generic family.
    font: baseFont.replace(/^([^,]+),/, `$1, ${ARABIC_FALLBACK},`),
    zoom: s.zoom,
    dir: s.dir,
    photoRadius: s.pshape === 'square' ? '10px' : '50%',
    headPad: scalePad(merged.headPad, marginFactor),
    sw: s.docSize === 'letter' ? '816px' : '794px',
    sh: s.docSize === 'letter' ? '1056px' : '1123px',
    secGap: (doc.layout.secGap ?? (s.spCustom ? 10 + 4 * spI : 22)) + 'px',
    entGap: (s.spCustom ? 6 + Math.round((spI * 8) / 3) : 14) + 'px',
    lstyle: listStyleCss(s),
    fs: fsPx + 'px',
    ws: ((clampStep(s.wsVal) - 3) * 1.5) + 'px',
    ls: ((clampStep(s.lsVal) - 3) * 0.3) + 'px',
    showTitle: s.hTitle !== false,
    labels: s.labels !== false,
    sumInHead: banner && !off.profile,
    footer: !!(s.fDate || s.fPage),
    footDate: s.fDate ? todayText() : '',
    footPage: (page: number, pages: number) => (!s.fPage ? '' : s.fFmt === 'long' ? `Page ${page} of ${pages}` : `${page}/${pages}`),
  }
}

export type SheetTheme = ReturnType<typeof buildTheme>

/** Colours a section uses, depending on the column it sits in. */
export function sectionTone(theme: SheetTheme, side: boolean) {
  return {
    head: side ? theme.sideHead : theme.mainHead,
    rule: side ? theme.sideRule : theme.mainRule,
    chip: side ? theme.chipBorder : '#aab2bd',
    sub: side ? theme.sideSub : theme.mainSub,
    muted: side ? theme.sideMuted : theme.mainMuted,
  }
}
export type SectionTone = ReturnType<typeof sectionTone>

function scalePad(pad: string, factor: number) {
  if (factor === 1) return pad
  return String(pad).replace(/(\d+)px/g, (_, n) => Math.round(Number(n) * factor) + 'px')
}

/** Mirrors left and right padding for right-to-left documents. */
function mirrorPad(pad: string) {
  const q = pad.split(' ')
  const f = q.length === 3 ? [q[0], q[1], q[2], q[1]] : q
  return [f[0], f[3], f[2], f[1]].join(' ')
}

export type ColumnView = {
  col: Column; side: boolean; flex: string; bg: string; color: string; pad: string; ids: SectionId[]
}

export function buildColumns(doc: CvDocument, theme: SheetTheme, off: HiddenMap): ColumnView[] {
  const shown = visibleSections(doc, off)
  const place = sectionPlacement(doc)
  let cols: ColumnView[]

  if (columnCount(doc) === 1) {
    cols = [{ col: 'main', side: false, flex: '1 1 auto', bg: '#ffffff', color: '#1d2430', pad: theme.classic ? '20px 48px 36px' : '20px 40px 36px', ids: shown }]
  } else {
    const g = Math.max(16, Math.min(120, Number(doc.layout.gap) || 72))
    const inner = Math.round(g * 0.55)
    const sInner = g - inner
    const rev = theme.bodyDir === 'row-reverse'
    const mainIds = shown.filter((id) => place[id] !== 'side')
    const sideIds = shown.filter((id) => place[id] === 'side')
    cols = []
    if (mainIds.length) cols.push({
      col: 'main', side: false, flex: theme.mainFlex, bg: '#ffffff', color: '#1d2430', ids: mainIds,
      pad: rev ? `20px 40px 36px ${inner}px` : `20px ${inner}px 36px 40px`,
    })
    if (sideIds.length) cols.push({
      col: 'side', side: true, flex: theme.sideFlex, bg: theme.sideBg, color: theme.sideColor, ids: sideIds,
      pad: rev ? `20px ${sInner}px 30px 32px` : `20px 32px 30px ${sInner}px`,
    })
    if (cols.length === 1) {
      cols[0].flex = '1 1 auto'
      cols[0].pad = cols[0].bg === '#ffffff' ? '20px 40px 36px' : '20px 40px'
    }
  }
  return cols.map((c) => {
    const pad = scalePad(c.pad, theme.marginFactor)
    return { ...c, pad: doc.settings.dir === 'rtl' ? mirrorPad(pad) : pad }
  })
}
