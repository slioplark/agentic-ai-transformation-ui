"use client"

import { getSessionUser, sessionCacheKey } from "@lib/session-storage"
import useSWR from "swr"

export function useAuth() {
  const {
    data: user,
    isValidating,
    mutate: refresh,
  } = useSWR(sessionCacheKey, getSessionUser, {
    revalidateOnFocus: false,
  })
  const role = typeof user?.role === "string" ? user.role : null
  const hasRole = (requiredRole: string) => role?.toLowerCase() === requiredRole.toLowerCase()

  return { user, role, hasRole, isAdmin: hasRole("admin"), isValidating, refresh }
}
