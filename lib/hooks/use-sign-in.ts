"use client"

import { signIn, signInPath, type SignInCredentials, type SignInResponse } from "@lib/api/auth"
import useSWRMutation from "swr/mutation"

export function useSignIn() {
  return useSWRMutation<SignInResponse, Error, string, SignInCredentials>(signInPath, (_path, { arg }) => signIn(arg))
}
