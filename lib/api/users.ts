import { api } from "@lib/api/client"

export type UserRole = "admin" | "editor" | "viewer"

export type ManagedUser = {
  user_id: string
  role: string
}

export type UserCreate = {
  user_id: string
  role?: UserRole
}

export type UserRoleUpdate = {
  role: UserRole
}

export const usersPath = "/api/users"

export function getUsers() {
  return api.get<ManagedUser[]>(usersPath)
}

export function createUser(payload: UserCreate) {
  return api.post<ManagedUser, UserCreate>(usersPath, payload)
}

export function updateUserRole(userId: string, payload: UserRoleUpdate) {
  return api.patch<ManagedUser, UserRoleUpdate>(`${usersPath}/${encodeURIComponent(userId)}/role`, payload)
}
