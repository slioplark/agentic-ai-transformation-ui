"use client"

import ArrowBackIcon from "@mui/icons-material/ArrowBack"
import IconButton from "@mui/material/IconButton"
import Stack from "@mui/material/Stack"
import Tooltip from "@mui/material/Tooltip"
import Typography from "@mui/material/Typography"
import Link from "next/link"
import type { ReactNode } from "react"

type PageHeaderProps = {
  children: ReactNode
  backLink?: {
    href: string
    label?: string
  }
}

export default function PageHeader({ children, backLink }: PageHeaderProps) {
  const title = (
    <Typography
      variant="h2"
      sx={{ lineHeight: "40px" }}
    >
      {children}
    </Typography>
  )

  if (!backLink) return title

  return (
    <Stack
      gap={1}
      direction="row"
      alignItems="center"
    >
      <Tooltip title={backLink.label}>
        <IconButton
          href={backLink.href}
          component={Link}
        >
          <ArrowBackIcon />
        </IconButton>
      </Tooltip>
      {title}
    </Stack>
  )
}
