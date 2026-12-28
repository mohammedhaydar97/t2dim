'use client'

import { useState } from 'react'
import { EMPLOYMENT_TYPES, WORK_TYPES, jobsKeyOf, type JobsKey } from '../../../model/catalog'
import { isBlankEntry } from '../../../model/entries'
import { employmentLabel, dateRangeText, splitLines, workTypeLabel } from '../../../model/format'
import type { SectionTone } from '../../../model/theme'
import type { Job } from '../../../schema'
import { useStudio } from '../../../state/studio-context'
import { Editable, multiLine } from '../../controls/editable'
import { Field } from '../../controls/field'
import { DateRange } from '../date-range'
import { EntryShell } from '../entry-shell'
import { SectionAdd } from '../section-add'
import { serialize } from '../../../model/richtext'
import type { SectionBodyProps } from './types'

/** Lines typed into a bullet, split on line breaks, bullets stripped. */
const toLines = (text: string) => multiLine(text).replace(/​/g, '').split('\n').map((p) => p.replace(/^[-•*]\s*/, '').trim()).filter(Boolean)

const focusBullet = (key: string) =>
  setTimeout(() => (document.querySelector(`[data-b="${key}"]`) as HTMLElement | null)?.focus(), 40)

function Bullets({ listKey, job }: { listKey: JobsKey; job: Job }) {
  const { theme, actions } = useStudio()
  const lines = splitLines(job.bullets)
  // Always splice into the latest saved bullets, not this render's copy.
  const fresh = () => splitLines(actions.getDoc().content[listKey].find((q) => q.id === job.id)?.bullets ?? job.bullets)
  const save = (a: string[]) => actions.updateJob(listKey, job.id, { bullets: a.join('\n') })

  if (!lines.length) {
    return (
      <div className={isBlankEntry(job) ? 'np' : 'np optc'} style={{ marginTop: 4 }}>
        <button className="addb" onClick={() => { save(['​']); focusBullet(job.id + '-0') }}>+ Add bullet point</button>
      </div>
    )
  }

  return (
    <>
      {theme.labels && (
        <Field fmtKey={`${job.id}.listTitle`}
          value={job.listTitle} placeholder="List title" onCommit={(listTitle) => actions.updateJob(listKey, job.id, { listTitle })}
          style={{ fontWeight: 700, fontSize: 12.5, marginTop: 6, color: theme.listColor }}
        />
      )}
      <ul style={{
        ['--bc' as string]: theme.bulletColor, listStyleType: theme.lstyle, margin: '2px 0 0', paddingInlineStart: 18,
        display: 'flex', flexDirection: 'column', gap: 2,
      }}>
        {lines.map((t, i) => (
          <Editable
            key={`${job.id}-${i}`} as="li" data-b={`${job.id}-${i}`} value={t} multiline rich
            onCommit={(text) => { const a = fresh(); a.splice(i, 1, ...toLines(text)); save(a) }}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return
              e.preventDefault()
              // Enter splits the bullet: what was typed stays, a new empty one follows.
              const parts = toLines(serialize(e.currentTarget))
              // Enter on an empty bullet: blurring commits the empty text, which removes it.
              if (!parts.length) { e.currentTarget.blur(); return }
              const a = fresh()
              a.splice(i, 1, ...parts)
              a.splice(i + parts.length, 0, '​')
              save(a)
              focusBullet(`${job.id}-${i + parts.length}`)
            }}
          />
        ))}
      </ul>
    </>
  )
}

/** Employment and work type. At the end of the entry, so showing them while editing doesn't move the text being edited. */
function TypeButtons({ job, onChange }: { job: Job; onChange: (patch: Partial<Job>) => void }) {
  return (
    <div className="np optc">
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 10px', marginTop: 6 }}>
        <span className="wt" role="group" aria-label="Employment type">
          {EMPLOYMENT_TYPES.map(([id, label]) => (
            <button key={id} aria-pressed={job.empType === id} onClick={() => onChange({ empType: job.empType === id ? '' : id })}>{label}</button>
          ))}
        </span>
        <span className="wt" role="group" aria-label="Work type">
          {WORK_TYPES.map(([id, label]) => (
            <button key={id} aria-pressed={job.workType === id} onClick={() => onChange({ workType: job.workType === id ? '' : id })}>{label}</button>
          ))}
        </span>
      </div>
    </div>
  )
}

function JobEntry({ listKey, job, index, count, tone }: {
  listKey: JobsKey; job: Job; index: number; count: number; tone: SectionTone
}) {
  const { doc, theme, actions } = useStudio()
  const set = (patch: Partial<Job>) => actions.updateJob(listKey, job.id, patch)
  const dateText = dateRangeText(doc.settings, job)
  const etText = employmentLabel(job)
  const wtText = workTypeLabel(job)
  // Empty extras only show while the entry is being edited, so the page keeps the PDF's spacing.
  const blank = isBlankEntry(job)
  const extra = (filled: unknown) => (filled || blank ? undefined : 'opti')
  const comma = (filled: unknown) => (filled ? undefined : blank ? 'np' : 'np opti')
  const [addingDesc, setAddingDesc] = useState(false)
  const contactText = [job.contactName, job.contactInfo].filter(Boolean).join(' | ')

  return (
    <EntryShell listKey={listKey} id={job.id} index={index} count={count} gap={theme.entGap}>
      {theme.classic ? (
        <>
          {/* Employer and place on the left, dates on the right, position in italics below. */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '2px 12px' }}>
            <div className="row grow" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline' }}>
              <Field fmtKey={`${job.id}.company`}
                as="strong" value={job.company} placeholder={listKey === 'vol' ? 'Organization' : 'Employer'} onCommit={(company) => set({ company })}
                style={{ fontWeight: 700 }}
              />
              <span className={comma(job.location || job.state || job.country)}>,</span>
              <Field fmtKey={`${job.id}.city`} as="span" className={extra(job.location)} value={job.location} placeholder="City" onCommit={(location) => set({ location })} style={{ marginInlineStart: 4 }} />
              <span className={comma(job.location && job.state)}>,</span>
              <Field fmtKey={`${job.id}.state`} as="span" className={extra(job.state)} value={job.state} placeholder="State" onCommit={(state) => set({ state })} style={{ marginInlineStart: 4 }} />
              <span className={comma((job.location || job.state) && job.country)}>,</span>
              <Field fmtKey={`${job.id}.country`} as="span" className={extra(job.country)} value={job.country} placeholder="Country" onCommit={(country) => set({ country })} style={{ marginInlineStart: 4 }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px 10px' }}>
              <DateRange value={job} onChange={set} />
              <span className="po">{dateText}</span>
            </div>
          </div>
          <div className="row" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 10px' }}>
            <Field fmtKey={`${job.id}.role`} as="span" value={job.role} placeholder="Position title" onCommit={(role) => set({ role })} style={{ fontStyle: 'italic' }} />
            <span className="po jobtype" style={{ fontSize: 12 }}>{[etText, wtText].filter(Boolean).join(' · ')}</span>
          </div>
        </>
      ) : (
        <>
        {/* Position, with the chosen employment and work type on the same line. */}
        <div className="row" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 10px' }}>
          <Field fmtKey={`${job.id}.role`}
            as="strong" value={job.role} placeholder="Position" onCommit={(role) => set({ role })}
            style={{ fontSize: 14, color: theme.roleColor }}
          />
          <span className="po jobtype" style={{ fontSize: 12, color: tone.muted }}>{[etText, wtText].filter(Boolean).join(' · ')}</span>
        </div>
        <Field fmtKey={`${job.id}.company`}
          value={job.company} placeholder={listKey === 'vol' ? 'Organization' : 'Company name'} onCommit={(company) => set({ company })}
          style={{ color: tone.sub, fontWeight: theme.orgW, fontSize: theme.orgSize }}
        />
          </>
      )}
      {(job.desc || addingDesc) && (
        <Editable
          as="p" data-b={`${job.id}-desc`} multiline rich value={job.desc} placeholder="Description (optional)"
          onCommit={(desc) => { set({ desc }); setAddingDesc(false) }}
          style={{ margin: '4px 0 0', whiteSpace: 'pre-line' }}
        />
      )}
      {!theme.classic && (
        <div className="row" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 10px', fontSize: 12, color: tone.muted, marginTop: 2 }}>
          <DateRange value={job} onChange={set} />
          <span className="po" style={{ color: tone.muted, fontSize: 12 }}>{dateText}</span>
          <Field fmtKey={`${job.id}.city`} as="span" className={extra(job.location)} value={job.location} placeholder="City" onCommit={(location) => set({ location })} />
          <span className={comma(job.location && job.state)}>,</span>
          <Field fmtKey={`${job.id}.state`} as="span" className={extra(job.state)} value={job.state} placeholder="State" onCommit={(state) => set({ state })} />
          <span className={comma((job.location || job.state) && job.country)}>,</span>
          <Field fmtKey={`${job.id}.country`} as="span" className={extra(job.country)} value={job.country} placeholder="Country" onCommit={(country) => set({ country })} />
        </div>
      )}
      <Bullets listKey={listKey} job={job} />
      {/* At the end of the entry, so it does not move the text being edited. */}
      {!job.desc && !addingDesc && (
        <div className={blank ? 'np' : 'np optc'}>
          <button className="addb" onClick={() => { setAddingDesc(true); focusBullet(`${job.id}-desc`) }}>+ Add description</button>
        </div>
      )}
      <TypeButtons job={job} onChange={set} />
      {/* Contact is on both experience and volunteering entries. */}
      <>
          {/* Empty contact rows only show while the entry is being edited. */}
          <div className={contactText ? "np" : "np optc"}>
            <div style={{ fontWeight: 700, fontSize: 12.5, marginTop: 6, color: theme.listColor }}>Contact</div>
            <div className="row" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 10px', fontSize: 12, color: tone.muted }}>
              <Field fmtKey={`${job.id}.contactName`} as="span" value={job.contactName} placeholder="Person name" onCommit={(contactName) => set({ contactName })} />
              <span aria-hidden="true">|</span>
              <Field fmtKey={`${job.id}.contactInfo`} as="span" value={job.contactInfo} placeholder="Person email or phone" onCommit={(contactInfo) => set({ contactInfo })} />
            </div>
          </div>
          {contactText && (
            <div className="po">
              <div style={{ fontWeight: 700, fontSize: 12.5, marginTop: 6, color: theme.listColor }}>Contact</div>
              <div style={{ fontSize: 12, color: tone.muted }}>{contactText}</div>
            </div>
          )}
      </>
    </EntryShell>
  )
}

/** Work experience and volunteering. */
export function JobsSection({ id, tone }: SectionBodyProps) {
  const { doc, actions } = useStudio()
  const key = jobsKeyOf(id)
  const jobs = doc.content[key]
  const blocked = jobs.some(isBlankEntry)

  return (
    <>
      {jobs.map((job, i) => (
        <JobEntry key={job.id} listKey={key} job={job} index={i} count={jobs.length} tone={tone} />
      ))}
      <SectionAdd blocked={blocked} onClick={() => actions.appendEntry(key)}>
        + {id === 'volunteering' ? 'Add volunteering entry' : 'Add position'}
      </SectionAdd>
    </>
  )
}
