"use client"

import {
  type ForestBranch,
  type ForestGrove as ForestGroveData,
  type ForestInterviewStatus,
  type ForestProjectBreadcrumb,
  type ForestTrunk,
  type ForestViewData,
} from "@lib/types/forest-view"
import ForestProjectFormDialog from "@(control)/components/ForestProjectFormDialog/ForestProjectFormDialog"
import { getForestProjectBreadcrumb } from "@(control)/components/ForestView/forestViewUtils"
import { useForestViews } from "@(control)/components/ForestView/useForestViews"
import PageHeader from "@(control)/components/PageHeader"
import type { RankBarData } from "@(control)/house/data/target-rank-bars"
import RankBar from "@app/components/RankBar/RankBar"
import type { ForestProject } from "@lib/api/forest-projects"
import { useAuth } from "@lib/hooks/use-auth"
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined"
import Box from "@mui/material/Box"
import Chip from "@mui/material/Chip"
import IconButton from "@mui/material/IconButton"
import Popover from "@mui/material/Popover"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import Link from "next/link"
import type { MouseEvent } from "react"
import { useState } from "react"
import { type BranchColor } from "./components/BranchButton/BranchButton"
import ForestInsightMap from "./components/ForestInsightMap/ForestInsightMap"
import ForestProjectMenu from "./components/ForestProjectMenu/ForestProjectMenu"
import styles from "./page.module.css"

type OpenProjectMenu = {
  anchorElement: HTMLElement
  insightLabel: string
  grove: ForestGroveData
  trunk: ForestTrunk
  branch: ForestBranch
}

type SelectedProject = {
  insightLabel: string
  project: ForestProject
  breadcrumb: ForestProjectBreadcrumb
}

type RankBarPopoverState = {
  anchorElement: HTMLElement
  rankBars: readonly RankBarData[]
}

const interviewStatuses = [
  { value: "pending", label: "待訪談" },
  { value: "ongoing", label: "訪談中" },
  { value: "completed", label: "已訪談" },
] as const satisfies readonly { value: ForestInterviewStatus; label: string }[]
const digitalRankOptions = [
  { rank: "R1", label: "R1: Connected", color: "error" },
  { rank: "R2", label: "R2: Optimized", color: "warning" },
  { rank: "R3", label: "R3: Transparent", color: "info" },
  { rank: "R4", label: "R4: Proactive", color: "secondary" },
  { rank: "R5", label: "R5: Agile", color: "success" },
] as const satisfies readonly { rank: string; label: string; color: BranchColor }[]
const forestviewInsights = [
  { id: "planning", name: "Planning" },
  { id: "customer", name: "Customer" },
  { id: "td", name: "TD" },
  { id: "operations", name: "Operations" },
  { id: "biz", name: "Biz Support" },
]

type DigitalRank = (typeof digitalRankOptions)[number]["rank"]
function getDigitalRankColor(digitalRank: string | undefined) {
  return digitalRankOptions.find(({ rank }) => rank === digitalRank)?.color
}

export default function ForestPage() {
  const { hasRole } = useAuth()
  const [selectedRank, setSelectedRank] = useState<DigitalRank | null>(null)
  const [rankBarPopover, setRankBarPopover] = useState<RankBarPopoverState | null>(null)
  const [openProjectMenu, setOpenProjectMenu] = useState<OpenProjectMenu | null>(null)
  const [selectedProject, setSelectedProject] = useState<SelectedProject | null>(null)
  const [expandedInsight, setExpandedInsight] = useState<string | null>(null)
  const [selectedInterviewStatus, setSelectedInterviewStatus] = useState<ForestInterviewStatus | null>(null)

  const { data: forestViews, isLoading } = useForestViews()
  const displayedInsights: {
    insight: Pick<ForestViewData["insight"], "node_id" | "name">
    forestView?: ForestViewData
  }[] = (forestViews ?? []).map((forestView) => ({ insight: forestView.insight, forestView }))
  for (const [index, insight] of forestviewInsights.entries()) {
    if (!displayedInsights.some((item) => item.insight.name === insight.name)) {
      displayedInsights.splice(index, 0, { insight: { node_id: insight.id, name: insight.name } })
    }
  }
  const openProjectsMenu = (
    event: MouseEvent<HTMLElement>,
    grove: ForestGroveData,
    trunk: ForestTrunk,
    branch: ForestBranch,
    insightLabel: string,
  ) => {
    setOpenProjectMenu({ anchorElement: event.currentTarget, insightLabel, grove, trunk, branch })
  }

  const closeProjectsMenu = () => setOpenProjectMenu(null)

  const openRankBarPopover = (event: MouseEvent<HTMLElement>, rankBars: readonly RankBarData[]) => {
    setRankBarPopover({ anchorElement: event.currentTarget, rankBars })
  }

  const closeRankBarPopover = () => setRankBarPopover(null)

  const selectProject = (project: ForestProject) => {
    if (!openProjectMenu) return

    setOpenProjectMenu(null)
    setSelectedProject({
      insightLabel: openProjectMenu.insightLabel,
      project,
      breadcrumb: getForestProjectBreadcrumb(
        project,
        openProjectMenu.grove,
        openProjectMenu.trunk,
        openProjectMenu.branch,
      ),
    })
  }

  return (
    <>
      <Stack
        gap={1}
        flexWrap="wrap"
        direction="row"
        alignItems="center"
      >
        <PageHeader>Forest View</PageHeader>
        {hasRole("admin") && (
          <IconButton
            href="/forest/manage"
            color="primary"
            component={Link}
          >
            <SettingsOutlinedIcon fontSize="small" />
          </IconButton>
        )}
      </Stack>
      <Stack
        gap={1}
        flexWrap="wrap"
        direction="row"
        alignItems="center"
        justifyContent="space-between"
      >
        <Stack
          gap={1}
          direction="row"
        >
          {interviewStatuses.map(({ label, value }) => (
            <Chip
              key={value}
              label={label}
              color="primary"
              variant={selectedInterviewStatus === value ? "filled" : "outlined"}
              onClick={() => setSelectedInterviewStatus((current) => (current === value ? null : value))}
            />
          ))}
        </Stack>
        <Stack
          gap={1}
          flexWrap="wrap"
          direction="row"
        >
          {digitalRankOptions.map(({ rank, label, color }) => (
            <Chip
              key={label}
              label={label}
              color={color}
              variant={selectedRank === rank ? "filled" : "outlined"}
              onClick={() => setSelectedRank((current) => (current === rank ? null : rank))}
            />
          ))}
        </Stack>
      </Stack>
      <Box className={`${styles.map} ${expandedInsight ? styles.mapExpanded : ""}`}>
        {displayedInsights
          .filter(({ insight }) => expandedInsight === null || expandedInsight === insight.node_id)
          .map(({ insight, forestView }) => (
            <ForestInsightMap
              key={insight.node_id}
              insight={insight}
              isLoading={isLoading}
              forestView={forestView}
              isExpanded={expandedInsight === insight.node_id}
              selectedRank={selectedRank}
              selectedInterviewStatus={selectedInterviewStatus}
              getBranchColor={getDigitalRankColor}
              onToggleExpanded={setExpandedInsight}
              onOpenProjectsMenu={openProjectsMenu}
              onOpenRankBarPopover={openRankBarPopover}
            />
          ))}
      </Box>
      <ForestProjectMenu
        anchorEl={openProjectMenu?.anchorElement ?? null}
        projects={openProjectMenu?.branch.projects ?? []}
        onClose={closeProjectsMenu}
        onSelect={selectProject}
      />
      <Popover
        open={Boolean(rankBarPopover)}
        anchorEl={rankBarPopover?.anchorElement ?? null}
        slotProps={{ paper: { sx: { width: 320, maxWidth: "calc(100vw - 32px)", p: 2 } } }}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        onClose={closeRankBarPopover}
      >
        <Stack gap={1}>
          {rankBarPopover?.rankBars.map(({ year, ranks }) => (
            <Stack
              sx={{ "& > :last-child": { flex: 1 } }}
              key={year}
              gap={1}
              direction="row"
              alignItems="center"
            >
              <Typography variant="body2">{year}</Typography>
              <RankBar ranks={ranks} />
            </Stack>
          ))}
        </Stack>
      </Popover>
      {selectedProject ? (
        <ForestProjectFormDialog
          key={selectedProject.project.project_id}
          project={selectedProject.project}
          breadcrumb={selectedProject.breadcrumb}
          insightLabel={selectedProject.insightLabel}
          onClose={() => setSelectedProject(null)}
        />
      ) : null}
    </>
  )
}
