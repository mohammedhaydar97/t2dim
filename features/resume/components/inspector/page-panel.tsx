'use client'

import { Contact } from 'lucide-react'
import { useStudio } from '../../state/studio-context'
import { AutoSlider, Group, Segmented, Slider, Toggle } from '../controls/inputs'

const SEC_MIN = 0
const SEC_MAX = 80

/** Paper, spacing, header and footer. */
export function PagePanel() {
  const { doc, off, theme, actions, ui } = useStudio()
  const s = doc.settings
  const secGap = Math.round(parseFloat(theme.secGap))

  return (
    <>
      <Group title="Paper">
        <Segmented
          label="Paper size" value={s.docSize === 'letter' ? 'letter' : 'a4'}
          options={[{ id: 'a4', label: 'A4' }, { id: 'letter', label: 'US Letter' }]}
          onChange={(v) => actions.setSettings({ docSize: v })}
        />
      </Group>

      <Group
        title="Spacing"
        action={doc.layout.secGap !== undefined ? <button type="button" className="link-btn" onClick={() => actions.setLayout({ secGap: undefined }, 'secGap')}>Reset</button> : undefined}
      >
        <Slider
          label="Between sections" value={secGap} min={SEC_MIN} max={SEC_MAX} step={2} format={(v) => `${v} px`}
          onChange={(v) => actions.setLayout({ secGap: v }, 'secGap')}
        />
        <AutoSlider label="Inside sections" on={s.spCustom} value={s.spVal} onToggle={() => actions.toggleSetting('spCustom')} onChange={(v) => actions.setSettings({ spVal: v }, 'spVal')} />
        <AutoSlider label="Page margins" on={s.mgCustom} value={s.mgVal} onToggle={() => actions.toggleSetting('mgCustom')} onChange={(v) => actions.setSettings({ mgVal: v }, 'mgVal')} />
      </Group>

      <Group title="Header">
        <Toggle on={s.hPhoto !== false} label="Photo" onToggle={() => actions.toggleSetting('hPhoto')} />
        <Toggle on={s.hTitle !== false} label="Job title under your name" onToggle={() => actions.toggleSetting('hTitle')} />
        <Toggle on={!off.profile} label="Summary" onToggle={() => actions.setHidden('profile', !off.profile)} />
        <button type="button" className="st-btn ghost wide" onClick={() => ui.setModal('main')}><Contact size={16} aria-hidden="true" />Contact details and links</button>
      </Group>

      <Group title="Lists">
        <Toggle on={s.labels !== false} label="Titles above bullet lists" hint={'For example "Tasks" or "Achievements"'} onToggle={() => actions.toggleSetting('labels')} />
      </Group>

      <Group title="Footer">
        <Toggle on={!!s.fDate} label="Date created" onToggle={() => actions.toggleSetting('fDate')} />
        <Toggle on={s.fPage !== false} label="Page numbers" onToggle={() => actions.toggleSetting('fPage')} />
        {s.fPage !== false && (
          <Segmented
            label="Page number style" value={s.fFmt === 'long' ? 'long' : 'short'}
            options={[{ id: 'short', label: '1/2' }, { id: 'long', label: 'Page 1 of 2' }]}
            onChange={(v) => actions.setSettings({ fFmt: v })}
          />
        )}
      </Group>
    </>
  )
}
