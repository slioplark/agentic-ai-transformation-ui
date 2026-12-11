"use client"

import { signOut, signOutPath } from "@lib/api/auth"
import useSWRMutation from "swr/mutation"

export function useSignOut() {
  return useSWRMutation<void, Error, string>(signOutPath, () => signOut())
}
