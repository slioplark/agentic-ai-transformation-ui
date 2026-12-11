"use client"

import PageHeader from "@(control)/components/PageHeader"
import PaperCard from "@app/components/PaperCard/PaperCard"
import Table, { type Config } from "@app/components/Table/Table"
import type { UserRole } from "@lib/api/users"
import { useAuth } from "@lib/hooks/use-auth"
import { useUpdateUserRole } from "@lib/hooks/use-update-user-role"
import { useUsers } from "@lib/hooks/use-users"
import { sessionCacheKey, updateSessionUser } from "@lib/session-storage"
import SearchIcon from "@mui/icons-material/Search"
import IconButton from "@mui/material/IconButton"
import InputAdornment from "@mui/material/InputAdornment"
import MenuItem from "@mui/material/MenuItem"
import Stack from "@mui/material/Stack"
import TextField from "@mui/material/TextField"
import { useState } from "react"
import { useSWRConfig } from "swr"
import AccountAddDilaogButton from "./AccountAddDilaogButton"
import AccountChangeRoleDialogButton from "./AccountChangeRoleDialogButton"
import { roleLabels, type Account } from "./data/accounts"

export default function AccountsPage() {
  const [roleFilter, setRoleFilter] = useState<UserRole | "">("")
  const [searchTerm, setSearchTerm] = useState("")
  const [searchResults, setSearchResults] = useState<Set<string> | null>(null)
  const { user } = useAuth()
  const { data: users, error, isLoading } = useUsers()
  const { mutate } = useSWRConfig()
  const { isMutating, trigger: updateRole } = useUpdateUserRole()

  const accounts: Account[] = (users ?? []).map((item) => {
    const profile = user?.user_id === item.user_id ? user : null
    return {
      ...item,
      name: profile?.name ?? null,
      email: profile?.email ?? null,
      department: profile?.department ?? null,
    }
  })

  const filteredAccounts = accounts.filter(
    ({ role, user_id }) =>
      (roleFilter === "" || role === roleFilter) && (searchResults === null || searchResults.has(user_id)),
  )

  const search = () => {
    if (!users || error) return
    const term = searchTerm.trim().toLowerCase()
    setSearchResults(
      term
        ? new Set(
            accounts
              .filter(({ name, email, user_id, department }) =>
                [name, email, department, user_id].some((value) => value?.toLowerCase().includes(term)),
              )
              .map(({ user_id }) => user_id),
          )
        : null,
    )
  }

  const clearSearch = () => {
    setSearchTerm("")
    setSearchResults(null)
  }

  const saveRole = async (userId: string, role: UserRole) => {
    if (isMutating) return false
    try {
      const saved = await updateRole({ userId, payload: { role } })
      if (user?.user_id === saved.user_id) {
        const updated = updateSessionUser({ ...user, role: saved.role })
        if (updated) await mutate(sessionCacheKey, updated, { revalidate: false })
      }
      clearSearch()
      return true
    } catch {
      // AppProviders reports API errors.
      return false
    }
  }

  const configs: Config<Account>[] = [
    {
      key: "name",
      header: "姓名",
      render: (account) => account.name,
    },
    {
      key: "user_id",
      header: "工號",
      render: (account) => account.user_id,
    },
    {
      key: "department",
      header: "部門",
      render: (account) => account.department,
    },
    {
      key: "role",
      header: "角色",
      render: (account) => roleLabels[account.role as UserRole] ?? account.role,
    },
    {
      key: "house",
      header: "House Project",
    },
    {
      key: "forest",
      header: "Forest Project",
    },
    {
      key: "actions",
      header: "",
      render: (account) => (
        <AccountChangeRoleDialogButton
          account={account}
          isMutating={isMutating}
          onSave={saveRole}
        />
      ),
    },
  ]

  return (
    <>
      <PageHeader>帳號與授權</PageHeader>
      <Stack
        gap={2}
        flexWrap="wrap"
        direction="row"
        alignItems="center"
        justifyContent="space-between"
      >
        <Stack
          gap={2}
          direction="row"
          alignItems="center"
        >
          <TextField
            size="small"
            label="搜尋"
            value={searchTerm}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      edge="end"
                      onClick={search}
                    >
                      <SearchIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          <TextField
            select
            size="small"
            label="角色"
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value as UserRole | "")}
          >
            <MenuItem value="">All</MenuItem>
            {Object.entries(roleLabels).map(([value, label]) => (
              <MenuItem
                key={value}
                value={value}
              >
                {label}
              </MenuItem>
            ))}
          </TextField>
        </Stack>
        <AccountAddDilaogButton
          disabled={!users || Boolean(error)}
          accounts={accounts}
          onAdd={() => {
            clearSearch()
            setRoleFilter("")
          }}
        />
      </Stack>
      <PaperCard sx={{ p: 0, borderBottom: 0 }}>
        <Table
          list={filteredAccounts}
          configs={configs}
          loading={isLoading}
          getRowKey={(account) => account.user_id}
        />
      </PaperCard>
    </>
  )
}
