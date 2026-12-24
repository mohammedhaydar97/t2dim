'use client'

import { Check } from 'lucide-react'
import { FONT_CATALOG, TEMPLATES } from '../../model/catalog'
import { TEMPLATE_TOKENS } from '../../model/theme'
import { useStudio } from '../../state/studio-context'
import { AutoSlider, Group, Slider } from '../controls/inputs'
import { TemplateArt } from './template-art'

const clampFs = (v: number) => Math.max(8, Math.min(24, Math.round(v * 2) / 2))

/** Template, typeface and text size. */
export function DesignPanel() {
  const { doc, theme, actions } = useStudio()
  const s = doc.settings
  const fonts = [
    { id: '', label: 'Template default', family: TEMPLATE_TOKENS[s.tpl].font },
    ...FONT_CATALOG.map((f) => ({ id: f.name, label: f.name, family: f.family })),
  ]

  return (
    <>
      <Group title="Template">
        <div className="tpl-grid">
          {TEMPLATES.map((t) => (
            <button key={t.id} type="button" className="tpl" aria-pressed={s.tpl === t.id} onClick={() => actions.setSettings({ tpl: t.id })}>
              <TemplateArt id={t.id} />
              <span className="tpl-name">{t.label}</span>
              <span className="tpl-desc">{t.desc}</span>
            </button>
          ))}
        </div>
      </Group>

      <Group title="Typeface">
        <div className="font-list">
          {fonts.map((f) => {
            const on = (s.font || '') === f.id
            return (
              <button key={f.id || 'default'} type="button" className="font-opt" aria-pressed={on} onClick={() => actions.setSettings({ font: f.id })}>
                <span style={{ fontFamily: f.family }}>{f.label}</span>
                {on && <Check size={16} aria-hidden="true" />}
              </button>
            )
          })}
        </div>
      </Group>

      <Group title="Text">
        <Slider
          label="Size" value={parseFloat(theme.fs)} min={8} max={24} step={0.5} format={(v) => `${v} px`}
          onChange={(v) => actions.setSettings({ fsPx: clampFs(v) }, 'fsPx')}
        />
        <AutoSlider label="Word spacing" on={s.wsCustom} value={s.wsVal} onToggle={() => actions.toggleSetting('wsCustom')} onChange={(v) => actions.setSettings({ wsVal: v }, 'wsVal')} />
        <AutoSlider label="Letter spacing" on={s.lsCustom} value={s.lsVal} onToggle={() => actions.toggleSetting('lsCustom')} onChange={(v) => actions.setSettings({ lsVal: v }, 'lsVal')} />
      </Group>
    </>
  )
}
