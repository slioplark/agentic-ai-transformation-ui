"use client"

import PageHeader from "@(control)/components/PageHeader"
import PaperCard from "@app/components/PaperCard/PaperCard"
import AddIcon from "@mui/icons-material/Add"
import EditIcon from "@mui/icons-material/Edit"
import SearchIcon from "@mui/icons-material/Search"
import Button from "@mui/material/Button"
import Dialog from "@mui/material/Dialog"
import DialogContent from "@mui/material/DialogContent"
import DialogContentText from "@mui/material/DialogContentText"
import DialogTitle from "@mui/material/DialogTitle"
import IconButton from "@mui/material/IconButton"
import InputAdornment from "@mui/material/InputAdornment"
import Menu from "@mui/material/Menu"
import MenuItem from "@mui/material/MenuItem"
import Stack from "@mui/material/Stack"
import Table from "@mui/material/Table"
import TableBody from "@mui/material/TableBody"
import TableCell from "@mui/material/TableCell"
import TableContainer from "@mui/material/TableContainer"
import TableHead from "@mui/material/TableHead"
import TableRow from "@mui/material/TableRow"
import TextField from "@mui/material/TextField"
import Tooltip from "@mui/material/Tooltip"
import Typography from "@mui/material/Typography"
import { useState } from "react"
import AccountInsightDrawerButton from "./AccountInsightDrawerButton"
import AccountsHouseDrawerButton from "./AccountsHouseDrawerButton"
import AddAccountDialog from "./AddAccountDialog"
import { accounts as initialAccounts, roleLabels, type Account, type AccountRole } from "./data/accounts.mock"

function scopeLabel(account: Account, count: number) {
  if (account.role === "admin") return "全部"
  if (account.role === "viewer") return "無"
  return count ? `${count} 個` : "無"
}

export default function AccountsPage() {
  const [roleMenu, setRoleMenu] = useState<{ anchor: HTMLElement; account: Account } | null>(null)
  const [accounts, setAccounts] = useState(initialAccounts)
  const [addOpen, setAddOpen] = useState(false)
  const [roleFilter, setRoleFilter] = useState<AccountRole | "">("")
  const [roleChange, setRoleChange] = useState<{ account: Account; role: AccountRole } | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [searchQuery, setSearchQuery] = useState("")

  const filteredAccounts = accounts.filter(
    ({ user, role }) =>
      (roleFilter === "" || role === roleFilter) &&
      [user.name, user.email, user.department, user.user_id].some((value) => value.toLowerCase().includes(searchQuery)),
  )

  const updateScope = (accountId: string, scope: "houseSectionIds" | "projectIds", ids: string[]) => {
    setAccounts((current) =>
      current.map((account) => (account.user.user_id === accountId ? { ...account, [scope]: ids } : account)),
    )
  }
  const confirmRole = () => {
    if (!roleChange) return
    setAccounts((current) =>
      current.map((account) =>
        account.user.user_id === roleChange.account.user.user_id ? { ...account, role: roleChange.role } : account,
      ),
    )
    setRoleChange(null)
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
                      onClick={() => setSearchQuery(searchTerm.trim().toLowerCase())}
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
            onChange={(event) => setRoleFilter(event.target.value as AccountRole | "")}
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
        <Button
          variant="contained"
          onClick={() => setAddOpen(true)}
          startIcon={<AddIcon />}
        >
          新增使用者
        </Button>
      </Stack>
      <TableContainer
        sx={{ p: 0 }}
        component={PaperCard}
      >
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>姓名</TableCell>
              <TableCell>工號</TableCell>
              <TableCell>部門</TableCell>
              <TableCell>角色</TableCell>
              <TableCell>房子區塊</TableCell>
              <TableCell>Insight 專案</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredAccounts.map((account) => (
              <TableRow key={account.user.user_id}>
                <TableCell>
                  <Typography variant="subtitle2">{account.user.name || "—"}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="subtitle2">{account.user.user_id}</Typography>
                </TableCell>
                <TableCell>{account.user.department || "—"}</TableCell>
                <TableCell>
                  <Stack
                    gap={0.5}
                    direction="row"
                    alignItems="center"
                  >
                    {roleLabels[account.role]}
                    <Tooltip title="編輯角色">
                      <IconButton
                        color="warning"
                        onClick={(event) => setRoleMenu({ anchor: event.currentTarget, account })}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </TableCell>
                <TableCell>
                  {account.role === "editor" ? (
                    <Stack
                      gap={0.5}
                      direction="row"
                      alignItems="center"
                    >
                      {scopeLabel(account, account.houseSectionIds.length)}區塊
                      <AccountsHouseDrawerButton
                        name={account.user.name || account.user.user_id}
                        onSave={(ids) => updateScope(account.user.user_id, "houseSectionIds", ids)}
                        selectedIds={account.houseSectionIds}
                      />
                    </Stack>
                  ) : (
                    scopeLabel(account, account.houseSectionIds.length)
                  )}
                </TableCell>
                <TableCell>
                  {account.role === "editor" ? (
                    <Stack
                      gap={0.5}
                      direction="row"
                      alignItems="center"
                    >
                      {scopeLabel(account, account.projectIds.length)}專案
                      <AccountInsightDrawerButton
                        name={account.user.name || account.user.user_id}
                        onSave={(ids) => updateScope(account.user.user_id, "projectIds", ids)}
                        selectedIds={account.projectIds}
                      />
                    </Stack>
                  ) : (
                    scopeLabel(account, account.projectIds.length)
                  )}
                </TableCell>
              </TableRow>
            ))}
            {filteredAccounts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5}>找不到符合條件的帳號。</TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </TableContainer>
      {addOpen ? (
        <AddAccountDialog
          onAdd={(account) => {
            setAccounts((current) => [...current, account])
            setSearchTerm("")
            setSearchQuery("")
            setRoleFilter("")
            setAddOpen(false)
          }}
          onClose={() => setAddOpen(false)}
          accounts={accounts}
        />
      ) : null}
      <Menu
        open={roleMenu !== null}
        anchorEl={roleMenu?.anchor}
        onClose={() => setRoleMenu(null)}
      >
        {(Object.entries(roleLabels) as [AccountRole, string][]).map(([role, label]) => (
          <MenuItem
            key={role}
            selected={roleMenu?.account.role === role}
            onClick={() => {
              if (roleMenu && role !== roleMenu.account.role) setRoleChange({ account: roleMenu.account, role })
              setRoleMenu(null)
            }}
          >
            {label}
          </MenuItem>
        ))}
      </Menu>
      <Dialog
        open={roleChange !== null}
        onClose={() => setRoleChange(null)}
      >
        <DialogTitle>是否變更角色</DialogTitle>
        <DialogContent>
          <Stack gap={2}>
            <DialogContentText>
              {roleChange ? `將 ${roleChange.account.user.name || roleChange.account.user.user_id} 的角色變更為「${roleLabels[roleChange.role]}」？` : ""}
              {roleChange?.role === "admin" ? "變更後可編輯全部區塊與專案。" : null}
              {roleChange?.role === "editor" ? "變更後可編輯已指派的區塊與專案。" : null}
              {roleChange?.role === "viewer" ? "變更後將無法編輯任何區塊與專案。" : null}
            </DialogContentText>
            <Stack
              gap={1}
              direction="row"
              justifyContent="flex-end"
            >
              <Button onClick={() => setRoleChange(null)}>取消</Button>
              <Button
                variant="contained"
                onClick={confirmRole}
              >
                確認
              </Button>
            </Stack>
          </Stack>
        </DialogContent>
      </Dialog>
    </>
  )
}
