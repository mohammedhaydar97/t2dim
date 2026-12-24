import 'server-only'
import { api } from '@/lib/api/client'
import { ResumeSchema, type ResumeInput } from './schema'

// Backend CRUD. Responses are validated so a backend change fails loudly here.
// Expected contract: GET/POST /resumes, GET/PUT/DELETE /resumes/:id with
// { id, title, data: CvDocument, updatedAt }.
export const resumesApi = {
  list: async () => ResumeSchema.array().parse(await api<unknown>('/resumes', { cache: 'no-store' })),
  get: async (id: string) => ResumeSchema.parse(await api<unknown>(`/resumes/${id}`, { cache: 'no-store' })),
  create: async (input: ResumeInput) => ResumeSchema.parse(await api<unknown>('/resumes', { method: 'POST', body: input })),
  update: async (id: string, input: ResumeInput) =>
    ResumeSchema.parse(await api<unknown>(`/resumes/${id}`, { method: 'PUT', body: input })),
  remove: (id: string) => api<null>(`/resumes/${id}`, { method: 'DELETE' }),
}
