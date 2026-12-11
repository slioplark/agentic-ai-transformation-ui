import type { ManagedUser, UserRole } from "@lib/api/users"

export type Account = ManagedUser & {
  name: string | null
  email: string | null
  department: string | null
}

export const roleLabels: Record<UserRole, string> = {
  admin: "Admin",
  editor: "Editor",
  viewer: "Viewer",
}
