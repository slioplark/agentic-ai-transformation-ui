"use client"

import type { UserRole } from "@lib/api/users"
import { getSessionUser, sessionCacheKey } from "@lib/session-storage"
import useSWR from "swr"

const roleOrder: readonly string[] = ["viewer", "editor", "admin"]

export function useAuth() {
  const {
    data: user,
    isValidating,
    mutate: refresh,
  } = useSWR(sessionCacheKey, getSessionUser, {
    revalidateOnFocus: false,
  })
  const role = user?.role
  const hasRole = (authRole: UserRole) => {
    const userRoleIndex = roleOrder.indexOf(role?.toLowerCase() ?? "")
    const authRoleIndex = roleOrder.indexOf(authRole)
    return userRoleIndex >= 0 && authRoleIndex >= 0 && userRoleIndex >= authRoleIndex
  }

  return { user, role, isValidating, hasRole, refresh }
}
