import { api } from "@lib/api/client"

export type User = {
  cn: string | null
  user_id: string
  name: string | null
  role: string
  email: string | null
  memberOf: string[] | null
  department: string | null
}

export type SignInCredentials = {
  username: string
  password: string
}

export type SignInResponse = {
  user: User
  session_token: string
}

export const signInPath = "/api/auth/sign-in"
export const signOutPath = "/api/auth/sign-out"

export function signIn(credentials: SignInCredentials) {
  return api.post<SignInResponse, SignInCredentials>(signInPath, credentials)
}

export function signOut() {
  return api.post<void, undefined>(signOutPath, undefined)
}
