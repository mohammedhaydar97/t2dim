import { FileText, KanbanSquare, Settings, UserRound, type LucideIcon } from 'lucide-react'
import type { Permission } from '@/lib/auth/permissions'

export type NavItem = { title: string; href: string; icon: LucideIcon; permission?: Permission }

// Add a page: add a route under app/(dashboard)/dashboard and an entry here.
export const navItems: NavItem[] = [
  { title: 'Applications', href: '/dashboard', icon: KanbanSquare },
  { title: 'Resumes', href: '/dashboard/resumes', icon: FileText, permission: 'resumes:read' },
  { title: 'Profile', href: '/dashboard/profile', icon: UserRound },
  { title: 'Settings', href: '/dashboard/settings', icon: Settings, permission: 'settings:read' },
]
