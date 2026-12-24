import 'server-only'
import { api } from '../client'
import type { Role } from '@/lib/auth/permissions'

export type LoginResponse = {
  accessToken: string
  user: { id: string; name: string; email: string; role: Role }
}

export const authApi = {
  login: (email: string, password: string) =>
    api<LoginResponse>('/auth/login', { method: 'POST', body: { email, password } }),
}
