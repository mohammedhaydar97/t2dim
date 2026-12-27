import { verifySessionForApi } from '@/lib/auth/api'
import { getResume } from '@/features/resume/queries'
import { renderPdf } from '@/features/resume/integrations/pdf'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await verifySessionForApi('resumes:read')
  if (denied) return denied

  const { id } = await params
  const resume = await getResume(id)
  if (!resume) return Response.json({ message: 'Not found' }, { status: 404 })
  const upstream = await renderPdf({ id: resume.id, title: resume.title, data: resume.data, updatedAt: resume.updatedAt })
  if (!upstream.ok) return Response.json({ message: 'PDF render failed' }, { status: 502 })

  return new Response(upstream.body, {
    headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="resume-${id}.pdf"` },
  })
}
