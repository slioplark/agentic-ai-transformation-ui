"use client"

import { createUser, usersPath, type ManagedUser, type UserCreate } from "@lib/api/users"
import { updateUserList } from "@lib/hooks/use-users"
import useSWRMutation from "swr/mutation"

export function useCreateUser() {
  return useSWRMutation<ManagedUser, Error, typeof usersPath, UserCreate, ManagedUser[] | undefined>(
    usersPath,
    (_key, { arg }) => createUser(arg),
    { populateCache: updateUserList, revalidate: false },
  )
}
