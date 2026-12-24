import 'server-only'
import { api } from '../client'
import type { User } from '@/types'

export const usersApi = {
  list: () => api<User[]>('/users', { cache: 'no-store' }),
  get: (id: string) => api<User>(`/users/${id}`),
}
