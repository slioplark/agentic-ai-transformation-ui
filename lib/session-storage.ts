import type { User } from "@lib/api/auth"

const sessionUserKey = "agentic-ai-transformation.user"
export const sessionCacheKey = "client-session"
export const sessionDurationMs = 8 * 60 * 60 * 1000

type StoredSession = {
  user: User
  expiresAt: number
  sessionToken: string
}

function parseStoredUser(value: unknown): User | null {
  if (typeof value !== "object" || value === null) return null

  const user = value as Partial<User>
  if (!user.user_id) return null

  return {
    user_id: user.user_id,
    cn: user.cn ?? null,
    name: user.name ?? null,
    role: user.role ?? "",
    email: user.email ?? null,
    memberOf: user.memberOf ?? null,
    department: user.department ?? null,
  }
}

function parseStoredSession(value: unknown): StoredSession | null {
  if (typeof value !== "object" || value === null) return null

  const session = value as StoredSession
  const user = parseStoredUser(session.user)
  if (!user || !Number.isFinite(session.expiresAt) || !session.sessionToken) return null

  return { user, expiresAt: session.expiresAt, sessionToken: session.sessionToken }
}

function getStoredSession(): StoredSession | null {
  if (typeof window === "undefined") return null

  const storedSession = sessionStorage.getItem(sessionUserKey)
  if (!storedSession) return null

  try {
    const session = parseStoredSession(JSON.parse(storedSession))
    if (!session || session.expiresAt <= Date.now()) {
      clearSessionUser()
      return null
    }
    return session
  } catch {
    clearSessionUser()
    return null
  }
}

export function getSessionUser(): User | null {
  return getStoredSession()?.user ?? null
}

export function getSessionToken(): string | null {
  return getStoredSession()?.sessionToken ?? null
}

export function getSessionExpiresAt(): number | null {
  return getStoredSession()?.expiresAt ?? null
}

export function setSessionUser(user: User, sessionToken: string): User {
  if (user.user_id === "") throw new Error("Sign-in response is missing user_id")
  if (!sessionToken) throw new Error("Sign-in response is missing session_token")

  const session: StoredSession = {
    user,
    expiresAt: Date.now() + sessionDurationMs,
    sessionToken,
  }
  sessionStorage.setItem(sessionUserKey, JSON.stringify(session))
  return user
}

export function clearSessionUser() {
  sessionStorage.removeItem(sessionUserKey)
}

export function updateSessionUser(user: User): User | null {
  const session = getStoredSession()
  if (!session || session.user.user_id !== user.user_id) return null
  sessionStorage.setItem(sessionUserKey, JSON.stringify({ ...session, user }))
  return user
}
