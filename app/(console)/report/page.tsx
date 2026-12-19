"use client"

import PageHeader from "@(control)/components/PageHeader"
import { getProjectById } from "@(control)/data/projects/projects.mock"
import TextBadge from "@app/components/TextBadge/TextBadge"
import { useAuth } from "@lib/hooks/use-auth"
import ArrowBackIcon from "@mui/icons-material/ArrowBack"
import Box from "@mui/material/Box"
import IconButton from "@mui/material/IconButton"
import Stack from "@mui/material/Stack"
import { alpha } from "@mui/material/styles"
import Tooltip from "@mui/material/Tooltip"
import Typography from "@mui/material/Typography"
import Link from "next/link"
import { redirect, useSearchParams } from "next/navigation"
import { Suspense } from "react"
import ReportForm from "./components/ReportForm/ReportForm"

function ReportPageContent() {
  const searchParams = useSearchParams()
  const projectId = searchParams.get("project_id")
  const project = getProjectById(projectId ?? "")

  if (!project) redirect("/house")

  return (
    <>
      <Box>
        <Stack
          gap={1}
          direction="row"
          alignItems="center"
        >
          <Tooltip title="返回">
            <IconButton
              href="/house"
              size="small"
              component={Link}
            >
              <ArrowBackIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Typography variant="body2">負責人填報</Typography>
          <TextBadge
            color="primary"
            label={project.area}
          />
        </Stack>
        <PageHeader>
          <Box
            component="span"
            sx={(theme) => ({
              mx: "5px",
              overflowWrap: "anywhere",
              backgroundImage: `linear-gradient(transparent 60%, ${alpha(theme.palette.success.main, 0.16)} 60%)`,
              boxDecorationBreak: "clone",
              WebkitBoxDecorationBreak: "clone",
            })}
          >
            {project.name}
          </Box>
        </PageHeader>
      </Box>
      <ReportForm
        area={project.area}
        projectId={project.project_id}
      />
    </>
  )
}

export default function ReportPage() {
  const { hasRole } = useAuth()

  if (!hasRole("editor")) redirect("/")

  return (
    <Suspense fallback={<Typography>正在載入填報項目…</Typography>}>
      <ReportPageContent />
    </Suspense>
  )
}
