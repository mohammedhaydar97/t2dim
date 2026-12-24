import type { TemplateId } from '../../model/catalog'

const line = (x: number, y: number, w: number, c = "#C9D1E0") => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={3} rx={1.5} fill={c} />

/** A small drawing of each template's page structure, for the template picker. */
export function TemplateArt({ id }: { id: TemplateId }) {
  return (
    <svg viewBox="0 0 120 150" className="tpl-art" aria-hidden="true">
      <rect width="120" height="150" rx="6" fill="#fff" />
      {id === 'banner' && (
        <>
          <rect width="120" height="38" rx="6" fill="#8A8F98" />
          <circle cx="22" cy="19" r="10" fill="#C9CDD4" />
          {line(38, 13, 46, '#fff')}{line(38, 21, 30, '#E4E6EA')}
          {[50, 58, 66, 80, 88, 96, 110, 118].map((y, i) => line(10, y, i % 3 === 0 ? 36 : 54))}
          {[50, 58, 66, 80, 88].map((y) => line(74, y, 36))}
          <rect x="10" y="46" width="22" height="2" fill="#A8325E" /><rect x="74" y="46" width="22" height="2" fill="#A8325E" />
        </>
      )}
      {id === 'sidebar' && (
        <>
          <rect x="78" width="42" height="150" rx="6" fill="#2B2F36" />
          {line(10, 14, 50, '#2B2F36')}{line(10, 22, 34)}
          <rect x="10" y="30" width="60" height="2" fill="#2B2F36" />
          {[42, 50, 58, 72, 80, 88, 102, 110].map((y, i) => line(10, y, i % 3 === 0 ? 30 : 58))}
          {[16, 24, 40, 48, 56, 72, 80].map((y) => line(86, y, 26, '#6B7280'))}
        </>
      )}
      {id === 'classic' && (
        <>
          {line(38, 12, 44, '#14203A')}{line(26, 20, 68)}
          {[34, 64, 102].map((y) => <rect key={y} x="10" y={y} width="100" height="1.5" fill="#14203A" />)}
          {[29, 59, 97].map((y) => line(10, y, 26, '#14203A'))}
          {[40, 46, 70, 76, 82, 88, 108, 114, 120].map((y, i) => (
            <g key={y}>{line(i % 3 === 0 ? 10 : 16, y, i % 3 === 0 ? 40 : 70)}{i % 3 === 0 && line(90, y, 20)}</g>
          ))}
        </>
      )}
    </svg>
  )
}
