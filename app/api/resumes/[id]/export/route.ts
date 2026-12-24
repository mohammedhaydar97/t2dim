import { verifySessionForApi } from '@/lib/auth/api'
import { resumesApi } from '@/features/resume/api'
import { renderPdf } from '@/features/resume/integrations/pdf'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await verifySessionForApi('resumes:read')
  if (denied) return denied

  const { id } = await params
  const upstream = await renderPdf(await resumesApi.get(id))
  if (!upstream.ok) return Response.json({ message: 'PDF render failed' }, { status: 502 })

  return new Response(upstream.body, {
    headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="resume-${id}.pdf"` },
  })
}
