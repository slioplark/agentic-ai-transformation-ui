import ArrowBackIcon from "@mui/icons-material/ArrowBack"
import CloseIcon from "@mui/icons-material/Close"
import IconButton from "@mui/material/IconButton"
import Stack from "@mui/material/Stack"
import Tooltip from "@mui/material/Tooltip"
import type { ReactNode } from "react"

export type DrawerNavigation = {
  onBack?: () => void
  onClose: () => void
}

export function DrawerBackButton({ onBack }: Pick<DrawerNavigation, "onBack">) {
  return onBack ? (
    <Tooltip title="返回">
      <IconButton
        sx={{ mx: "-4px" }}
        size="small"
        onClick={onBack}
      >
        <ArrowBackIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  ) : null
}

export default function DrawerHeaderActions({
  children,
  onClose,
}: Pick<DrawerNavigation, "onClose"> & { children?: ReactNode }) {
  return (
    <Stack direction="row">
      {children}
      <IconButton
        size="small"
        onClick={onClose}
      >
        <CloseIcon fontSize="small" />
      </IconButton>
    </Stack>
  )
}
