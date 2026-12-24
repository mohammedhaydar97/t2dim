'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useSyncExternalStore } from 'react'

// What is actually showing: the `dark` class on <html>. Reading it directly stays
// right when the theme is still "system" and next-themes has not resolved it yet.
const subscribe = (cb: () => void) => {
  const mo = new MutationObserver(cb)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  return () => mo.disconnect()
}
const isDark = () => document.documentElement.classList.contains('dark')

/**
 * A light / dark switch. The look is done with CSS (the `dark` class on <html>),
 * so it renders correctly on the first paint with no flash or hydration mismatch.
 */
export function ThemeToggle() {
  const { setTheme } = useTheme()
  const dark = useSyncExternalStore(subscribe, isDark, () => false)
  return (
    <button
      type="button" role="switch" aria-label="Dark mode" aria-checked={dark}
      title="Switch between light and dark"
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      className="relative inline-flex h-7 w-14 shrink-0 cursor-pointer items-center rounded-full border bg-muted px-1 outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/40"
    >
      <Sun className="absolute left-1.5 size-4 text-amber-500" />
      <Moon className="absolute right-1.5 size-4 text-indigo-400" />
      <span className="relative z-10 size-5 rounded-full bg-background shadow-sm ring-1 ring-border transition-transform duration-200 dark:translate-x-7" />
    </button>
  )
}
