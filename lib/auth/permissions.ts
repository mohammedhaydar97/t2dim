// Single source of truth for authorization (RBAC). Add roles/permissions here.
export const ROLES = ['admin', 'manager', 'user'] as const
export type Role = (typeof ROLES)[number]

export type Permission = 'users:read' | 'users:write' | 'settings:read' | 'settings:write' | 'resumes:read' | 'resumes:write'

const matrix: Record<Role, readonly Permission[]> = {
  admin: ['users:read', 'users:write', 'settings:read', 'settings:write', 'resumes:read', 'resumes:write'],
  manager: ['users:read', 'settings:read', 'resumes:read', 'resumes:write'],
  user: ['resumes:read', 'resumes:write'],
}

export const can = (role: Role, permission: Permission) =>
  matrix[role].includes(permission)
