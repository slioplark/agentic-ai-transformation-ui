"use client"

import { useAuth } from "@lib/hooks/use-auth"
import EditIcon from "@mui/icons-material/Edit"
import IconButton from "@mui/material/IconButton"
import Tooltip from "@mui/material/Tooltip"
import Link from "next/link"

export default function ReportLink({ projectId }: { projectId: string }) {
  const { hasRole } = useAuth()

  if (!hasRole("editor")) return null

  return (
    <Tooltip title="填報">
      <IconButton
        href={`/report?project_id=${encodeURIComponent(projectId)}`}
        size="small"
        color="warning"
        component={Link}
      >
        <EditIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  )
}
