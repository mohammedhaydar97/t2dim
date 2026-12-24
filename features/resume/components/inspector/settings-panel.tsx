'use client'

import { RotateCcw, Sparkles, UserRound } from 'lucide-react'
import { readProfile } from '@/features/profile/store'
import { BULLET_STYLES } from '../../model/catalog'
import { formatDate } from '../../model/format'
import { useStudio } from '../../state/studio-context'
import { Group, Segmented, Toggle } from '../controls/inputs'

/** Language direction, dates, bullets and content shortcuts. */
export function SettingsPanel() {
  const { doc, actions } = useStudio()
  const s = doc.settings
  const setCustom = (v: string) => actions.setSettings({ bulletStyle: 'custom', bulletCustom: v.slice(0, 2) })

  return (
    <>
      <Group title="Writing direction">
        <Segmented
          label="Writing direction" value={s.dir === 'rtl' ? 'rtl' : 'ltr'}
          options={[{ id: 'ltr', label: 'Left to right' }, { id: 'rtl', label: 'Right to left' }]}
          onChange={(v) => actions.setSettings({ dir: v })}
        />
      </Group>

      <Group title="Dates" hint={`Example: ${formatDate(s, 2026, 12, 21)}`}>
        <Segmented
          label="Date order" value={s.dFmt === 'mdy' ? 'mdy' : s.dFmt === 'ymd' ? 'ymd' : 'dmy'}
          options={[{ id: 'dmy', label: 'Day first' }, { id: 'mdy', label: 'Month first' }, { id: 'ymd', label: 'Year first' }]}
          onChange={(v) => actions.setSettings({ dFmt: v })}
        />
        <label className="field">
          <span>Separator for number dates</span>
          <select value={s.dSep ?? '/'} onChange={(e) => actions.setSettings({ dSep: e.target.value })}>
            <option value="/">/ slash</option>
            <option value="-">- dash</option>
            <option value=".">. dot</option>
            <option value=" ">space</option>
          </select>
        </label>
        <Toggle on={s.dMonthName !== false} label="Month names" hint="Jan 2024 instead of 01/2024" onToggle={() => actions.toggleSetting('dMonthName')} />
        <Toggle on={!!s.dMonths} label="Arabic month names" onToggle={() => actions.toggleSetting('dMonths')} />
        <Toggle on={!!s.dPresent} label={'Arabic for "Present"'} onToggle={() => actions.toggleSetting('dPresent')} />
      </Group>

      <Group title="Bullet character">
        <div className="bullets" role="radiogroup" aria-label="Bullet character">
          {BULLET_STYLES.filter((o) => o.id !== 'custom').map((o) => (
            <button key={o.id} type="button" role="radio" aria-checked={(s.bulletStyle || 'disc') === o.id} title={o.label} aria-label={o.label} onClick={() => actions.setSettings({ bulletStyle: o.id })}>
              {o.ch}
            </button>
          ))}
          <input
            key={s.bulletCustom} type="text" maxLength={2} defaultValue={s.bulletCustom} placeholder="Own" aria-label="Your own bullet character"
            className={s.bulletStyle === 'custom' ? 'on' : ''}
            onBlur={(e) => { if (e.target.value) setCustom(e.target.value) }}
            onKeyDown={(e) => { if (e.key === 'Enter' && e.currentTarget.value) setCustom(e.currentTarget.value) }}
          />
        </div>
      </Group>

      <Group title="Content">
        <div className="stack">
          <button type="button" className="st-btn ghost wide" onClick={() => actions.applyProfile(readProfile())}><UserRound size={16} aria-hidden="true" />Fill in from my profile</button>
          <button type="button" className="st-btn ghost wide" onClick={actions.loadSample}><Sparkles size={16} aria-hidden="true" />Replace with example content</button>
          <button type="button" className="st-btn ghost wide" onClick={() => actions.startBlank(readProfile())}><RotateCcw size={16} aria-hidden="true" />Start from an empty CV</button>
        </div>
        <p className="ig-hint">Changed your mind? Undo is at the top.</p>
      </Group>
    </>
  )
}
