'use client'

import { isBlankEntry } from '../../../model/entries'
import { dateRangeText } from '../../../model/format'
import type { Education } from '../../../schema'
import { useStudio } from '../../../state/studio-context'
import { DateRange } from '../date-range'
import { Field } from '../../controls/field'
import { SectionAdd } from '../section-add'
import { EntryShell } from '../entry-shell'
import type { SectionBodyProps } from './types'

export function EducationSection({ tone }: SectionBodyProps) {
  const { doc, theme, actions } = useStudio()
  const list = doc.content.edu
  const blocked = list.some(isBlankEntry)

  return (
    <>
      {list.map((e, i) => {
        const set = (patch: Partial<Education>) => actions.updateEducation(e.id, patch)
        return (
          <EntryShell key={e.id} listKey="edu" id={e.id} index={i} count={list.length} gap="10px">
            {theme.classic ? (
              <>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '2px 12px' }}>
                  <div className="row grow">
                    <Field fmtKey={`${e.id}.school`} as="strong" value={e.school} placeholder="School" onCommit={(school) => set({ school })} style={{ fontWeight: 700 }} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px 10px' }}>
                    <DateRange value={e} onChange={set} />
                    <span className="po">{dateRangeText(doc.settings, e)}</span>
                  </div>
                </div>
                <Field fmtKey={`${e.id}.degree`} as="span" value={e.degree} placeholder="Degree, major" onCommit={(degree) => set({ degree })} style={{ fontStyle: 'italic' }} />
              </>
            ) : (
              <>
                <Field fmtKey={`${e.id}.degree`} as="strong" value={e.degree} placeholder="Degree or course" onCommit={(degree) => set({ degree })} style={{ fontSize: 14, color: theme.roleColor }} />
                <Field fmtKey={`${e.id}.school`} value={e.school} placeholder="School" onCommit={(school) => set({ school })} style={{ color: tone.sub, fontWeight: theme.orgW, fontSize: theme.orgSize }} />
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 10px', fontSize: 12, color: tone.muted }}>
                  <DateRange value={e} onChange={set} />
                  <span className="po">{dateRangeText(doc.settings, e)}</span>
                </div>
                  </>
            )}
            {/* An empty GPA row only shows while the entry is being edited. */}
            <div className={e.gpa ? 'np' : 'np optc'}>
              <div className="row" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: tone.muted }}>
                <span>GPA</span>
                <Field fmtKey={`${e.id}.gpa`} as="span" value={e.gpa} placeholder="e.g. 3.8 / 4.0" onCommit={(gpa) => set({ gpa })} />
              </div>
            </div>
            {e.gpa && <div className="po" style={{ fontSize: 12, color: tone.muted }}>GPA: {e.gpa}</div>}
          </EntryShell>
        )
      })}
      <SectionAdd blocked={blocked} onClick={() => actions.appendEntry('edu')}>+ Add education</SectionAdd>
    </>
  )
}
