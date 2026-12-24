import type { Role } from '@/lib/auth/permissions'

export type User = {
  id: string
  name: string
  email: string
  role: Role
}
