"use client"

import type { User } from "@lib/api/auth"
import { useSignOut } from "@lib/hooks/use-sign-out"
import { clearSessionUser, sessionCacheKey } from "@lib/session-storage"
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined"
import ApartmentOutlinedIcon from "@mui/icons-material/ApartmentOutlined"
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined"
import Avatar from "@mui/material/Avatar"
import ListItemText from "@mui/material/ListItemText"
import Menu from "@mui/material/Menu"
import MenuItem from "@mui/material/MenuItem"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useSWRConfig } from "swr"
import styles from "./AppShell.module.css"

function splitUserName(name: string) {
  const separatorIndex = name.search(/[-–—](?!.*[-–—])/)

  return {
    englishName: separatorIndex === -1 ? "" : name.slice(0, separatorIndex).trim(),
    chineseName: name.slice(separatorIndex + 1).trim(),
  }
}

export default function AccountMenu({ user }: { user: User }) {
  const router = useRouter()
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const { mutate } = useSWRConfig()
  const { trigger: signOut, isMutating } = useSignOut()

  const userProfile = { ...user, ...splitUserName(user.name ?? "") }

  function handleSignOut() {
    if (isMutating) return

    void signOut().catch(() => undefined)
    void mutate(sessionCacheKey, null, { revalidate: false })

    setMenuAnchor(null)
    clearSessionUser()

    router.replace("/")
  }

  return (
    <>
      <Avatar
        onClick={(event) => setMenuAnchor(event.currentTarget)}
        className={styles.accountButton}
        component="button"
        aria-expanded={Boolean(menuAnchor)}
        aria-haspopup="menu"
        sx={[
          (theme) => ({
            color: "white",
            background: theme.palette.secondary.main,
          }),
        ]}
      >
        <span>{userProfile.chineseName.slice(0, 1)}</span>
      </Avatar>
      <Menu
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        anchorEl={menuAnchor}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{
          list: { sx: { minWidth: 280 } },
          paper: { sx: { mt: 1 } },
        }}
      >
        <MenuItem className={styles.accountIdentity}>
          <Avatar
            sx={[
              (theme) => ({
                color: "white",
                background: theme.palette.secondary.main,
              }),
            ]}
          >
            <span>{userProfile.chineseName.slice(0, 1)}</span>
          </Avatar>
          <ListItemText
            primary={userProfile.chineseName}
            secondary={userProfile.user_id}
          />
        </MenuItem>
        <MenuItem sx={{ display: "flex", gap: 1 }}>
          <AccountCircleOutlinedIcon fontSize="small" />
          <ListItemText>{userProfile.role || "Viewer"}</ListItemText>
        </MenuItem>
        <MenuItem sx={{ display: "flex", gap: 1 }}>
          <ApartmentOutlinedIcon fontSize="small" />
          <ListItemText>{userProfile.department}</ListItemText>
        </MenuItem>
        <MenuItem
          sx={{ display: "flex", gap: 1 }}
          onClick={handleSignOut}
        >
          <LogoutOutlinedIcon fontSize="small" />
          <ListItemText>登出</ListItemText>
        </MenuItem>
      </Menu>
    </>
  )
}
