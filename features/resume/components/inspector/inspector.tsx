'use client'

import { FileText, LayoutList, Palette, PanelLeftClose, SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { DesignPanel } from './design-panel'
import { PagePanel } from './page-panel'
import { SectionsPanel } from './sections-panel'
import { SettingsPanel } from './settings-panel'

const TABS = [
  { id: 'design', label: 'Design', icon: Palette, Panel: DesignPanel },
  { id: 'sections', label: 'Sections', icon: LayoutList, Panel: SectionsPanel },
  { id: 'page', label: 'Page', icon: FileText, Panel: PagePanel },
  { id: 'settings', label: 'Settings', icon: SlidersHorizontal, Panel: SettingsPanel },
] as const
type Tab = (typeof TABS)[number]['id']

/** The docked side panel: a rail of tabs and the open tab's settings. Clicking the open tab folds the panel away. */
export function Inspector() {
  const [tab, setTab] = useState<Tab | null>('design')
  const open = TABS.find((t) => t.id === tab)

  return (
    <aside className="np st-side">
      <nav className="st-rail" aria-label="Editor panels">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" className="rail-btn" aria-pressed={tab === id} aria-controls="st-panel" onClick={() => setTab((cur) => (cur === id ? null : id))}>
            <Icon size={20} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </nav>
      {open && (
        <div id="st-panel" className="st-panel" role="region" aria-label={open.label}>
          <div className="st-panel-head">
            <h2>{open.label}</h2>
            <button type="button" className="icon-btn" aria-label="Fold the panel away" title="Fold away" onClick={() => setTab(null)}><PanelLeftClose size={18} /></button>
          </div>
          <div className="st-panel-body"><open.Panel /></div>
        </div>
      )}
    </aside>
  )
}
