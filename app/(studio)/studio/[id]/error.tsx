'use client'

import Link from 'next/link'

export default function StudioError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div style={{ padding: 28, color: '#fff', display: 'grid', gap: 12, maxWidth: 480 }}>
      <p style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>Couldn&apos;t open this CV.</p>
      <p style={{ margin: 0, fontSize: 14, color: '#c9d1de' }}>The server didn&apos;t respond. Your unsaved changes are kept on this device.</p>
      <div style={{ display: 'flex', gap: 16, fontSize: 14 }}>
        <button onClick={reset} style={{ font: 'inherit', color: '#6fd6b4', background: 'none', border: 0, padding: 0, cursor: 'pointer', textDecoration: 'underline' }}>Retry</button>
        <Link href="/dashboard/resumes" style={{ color: '#6fd6b4' }}>Back to resumes</Link>
      </div>
    </div>
  )
}
