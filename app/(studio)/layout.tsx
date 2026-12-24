import type { Metadata } from 'next'
import { cvFontVariables } from '@/features/resume/fonts'
import '@/features/resume/styles/cv-studio.css'

export const metadata: Metadata = { title: 'CV Studio' }

// The studio is full-screen and has its own look, so it sits outside the
// dashboard layout. Its styles are scoped to .cv-studio.
export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return <div className={`cv-studio ${cvFontVariables}`}>{children}</div>
}
