"use client"

import PageHeader from "@(control)/components/PageHeader"
import PaperCard from "@app/components/PaperCard/PaperCard"
import type { UserRole } from "@lib/api/users"
import { useAuth } from "@lib/hooks/use-auth"
import { useUpdateUserRole } from "@lib/hooks/use-update-user-role"
import { useUsers } from "@lib/hooks/use-users"
import { sessionCacheKey, updateSessionUser } from "@lib/session-storage"
import SearchIcon from "@mui/icons-material/Search"
import IconButton from "@mui/material/IconButton"
import InputAdornment from "@mui/material/InputAdornment"
import MenuItem from "@mui/material/MenuItem"
import Skeleton from "@mui/material/Skeleton"
import Stack from "@mui/material/Stack"
import Table from "@mui/material/Table"
import TableBody from "@mui/material/TableBody"
import TableCell from "@mui/material/TableCell"
import TableContainer from "@mui/material/TableContainer"
import TableHead from "@mui/material/TableHead"
import TableRow from "@mui/material/TableRow"
import TextField from "@mui/material/TextField"
import Typography from "@mui/material/Typography"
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
  const { trigger: updateRole, isMutating } = useUpdateUserRole()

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
    ({ user_id, role }) =>
      (roleFilter === "" || role === roleFilter) && (searchResults === null || searchResults.has(user_id)),
  )

  const search = () => {
    if (!users || error) return
    const term = searchTerm.trim().toLowerCase()
    setSearchResults(
      term
        ? new Set(
            accounts
              .filter(({ name, email, department, user_id }) =>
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
            onChange={(event) => setSearchTerm(event.target.value)}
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
          onAdd={() => {
            clearSearch()
            setRoleFilter("")
          }}
          disabled={!users || Boolean(error)}
          accounts={accounts}
        />
      </Stack>
      <TableContainer
        sx={{ p: 0, borderBottom: 0 }}
        component={PaperCard}
      >
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>姓名</TableCell>
              <TableCell>工號</TableCell>
              <TableCell>部門</TableCell>
              <TableCell>角色</TableCell>
              <TableCell>House Project</TableCell>
              <TableCell>Forest Project</TableCell>
              <TableCell></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {!error
              ? filteredAccounts.map((account) => (
                  <TableRow key={account.user_id}>
                    <TableCell>
                      <Typography variant="subtitle2">{account.name || "—"}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle2">{account.user_id}</Typography>
                    </TableCell>
                    <TableCell>{account.department || "—"}</TableCell>
                    <TableCell>{roleLabels[account.role as UserRole] ?? account.role}</TableCell>
                    <TableCell>—</TableCell>
                    <TableCell>—</TableCell>
                    <TableCell>
                      <AccountChangeRoleDialogButton
                        onSave={saveRole}
                        account={account}
                        isMutating={isMutating}
                      />
                    </TableCell>
                  </TableRow>
                ))
              : null}
            {!users && isLoading ? (
              Array.from({ length: 5 }, (_, rowIndex) => (
                <TableRow key={rowIndex}>
                  {Array.from({ length: 7 }, (_, cellIndex) => (
                    <TableCell key={cellIndex}>
                      <Skeleton />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : users && !error && filteredAccounts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7}>找不到符合條件的帳號。</TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  )
}
