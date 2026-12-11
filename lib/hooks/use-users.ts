"use client"

import { getUsers, usersPath, type ManagedUser } from "@lib/api/users"
import useSWR from "swr"

export function useUsers() {
  return useSWR(usersPath, getUsers)
}

export function updateUserList(saved: ManagedUser, users: ManagedUser[] | undefined) {
  if (!users) return users
  return users.some((user) => user.user_id === saved.user_id)
    ? users.map((user) => (user.user_id === saved.user_id ? saved : user))
    : [...users, saved]
}
