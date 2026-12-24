import { requirePermission } from '@/lib/auth/dal'

export default async function SettingsPage() {
  await requirePermission('settings:read')
  return <h1 className="text-2xl font-semibold">Settings</h1>
}
