"use client"

import { updateUserRole, usersPath, type ManagedUser, type UserRoleUpdate } from "@lib/api/users"
import { updateUserList } from "@lib/hooks/use-users"
import useSWRMutation from "swr/mutation"

type UpdateUserRole = { userId: string; payload: UserRoleUpdate }

export function useUpdateUserRole() {
  return useSWRMutation<ManagedUser, Error, typeof usersPath, UpdateUserRole, ManagedUser[] | undefined>(
    usersPath,
    (_key, { arg }) => updateUserRole(arg.userId, arg.payload),
    { populateCache: updateUserList, revalidate: false },
  )
}
