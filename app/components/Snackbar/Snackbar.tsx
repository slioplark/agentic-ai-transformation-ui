"use client"

import Alert, { type AlertProps } from "@mui/material/Alert"
import type { SnackbarProps } from "@mui/material/Snackbar"
import MuiSnackbar from "@mui/material/Snackbar"
import { useState } from "react"

export default function Snackbar({
  message,
  severity,
  onDismiss,
  ...props
}: SnackbarProps & { severity: NonNullable<AlertProps["severity"]>; onDismiss?: () => void }) {
  const [open, setOpen] = useState(true)
  const close = () => {
    setOpen(false)
    onDismiss?.()
  }

  return (
    <MuiSnackbar
      {...props}
      open={open}
      onClose={(event, reason) => {
        props.onClose?.(event, reason)
        if (reason !== "clickaway") close()
      }}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      autoHideDuration={6000}
    >
      <Alert
        severity={severity}
        onClose={close}
      >
        {message}
      </Alert>
    </MuiSnackbar>
  )
}
