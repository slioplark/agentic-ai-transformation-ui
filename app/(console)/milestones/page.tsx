"use client"

import PageHeader from "@(control)/components/PageHeader"
import {
  daysBetween,
  projectStatus,
  projects,
  snapshot,
  type ProjectData,
} from "@(control)/data/projects/projects.mock"
import Drawer from "@app/components/Drawer/Drawer"
import useDrawerStack from "@app/components/Drawer/useDrawerStack"
import HouseProjectDrawerContent from "@app/components/HouseProjectDrawerContent/HouseProjectDrawerContent"
import Typography from "@mui/material/Typography"
import { useSearchParams } from "next/navigation"
import { Suspense, useMemo, useState } from "react"
import MilestoneFilterBar, {
  type AreaFilter,
  type StatusFilter,
} from "./components/MilestoneFilterBar/MilestoneFilterBar"
import MilestoneTable from "./components/MilestoneTable/MilestoneTable"

const areaFilters = new Set<AreaFilter>(["all", "Insight Solutions", "Domain Hubs", "AI Infrastructure", "Pillars"])
const snapshotHorizon = new Date(`${snapshot}T00:00:00`)
snapshotHorizon.setDate(snapshotHorizon.getDate() + 14)
const horizon = snapshotHorizon.toISOString().slice(0, 10)

const isStale = (project: ProjectData) => daysBetween(project.updated, snapshot) > 7
const isOverdue = (project: ProjectData) => project.gates.some((gate) => !gate.is_done && gate.baseline_date < snapshot)
const isUpcoming = (project: ProjectData) =>
  project.gates.some((gate) => !gate.is_done && gate.baseline_date >= snapshot && gate.baseline_date <= horizon)

function MilestonesPageContent() {
  const searchParams = useSearchParams()
  const requestedArea = searchParams.get("area")
  const [area, setArea] = useState<AreaFilter>(
    areaFilters.has(requestedArea as AreaFilter) ? (requestedArea as AreaFilter) : "all",
  )
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<StatusFilter>("all")
  const { drawer, contentKey, isOpen, navigation, open, push } = useDrawerStack<string>()

  const visibleProjects = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase()
    return projects
      .filter((project) => {
        const matchesQuery =
          !normalizedQuery ||
          `${project.name} ${project.project} ${project.owner} ${project.issue}`
            .toLocaleLowerCase()
            .includes(normalizedQuery)
        const matchesArea = area === "all" || project.area === area
        const matchesStatus =
          status === "all" ||
          (status === "stale" && isStale(project)) ||
          (status === "upcoming" && isUpcoming(project)) ||
          (status === "overdue" && isOverdue(project)) ||
          projectStatus(project) === status
        return matchesQuery && matchesArea && matchesStatus
      })
      .sort((first, second) => {
        const rank = (project: ProjectData) => {
          const statusRank = { error: 0, warning: 2, success: 3 }[projectStatus(project)]
          return isStale(project) ? Math.min(1, statusRank) : statusRank
        }
        return rank(first) - rank(second) || first.name.localeCompare(second.name, "zh-Hant")
      })
  }, [area, query, status])

  return (
    <>
      <PageHeader>專案與 D-gate</PageHeader>
      <MilestoneFilterBar
        area={area}
        query={query}
        status={status}
        totalCount={projects.length}
        resultCount={visibleProjects.length}
        onAreaChange={setArea}
        onQueryChange={setQuery}
        onStatusChange={setStatus}
      />
      <MilestoneTable
        onOpen={(project) => open(project.project_id)}
        projects={visibleProjects}
      />
      <Typography
        color="text.secondary"
        variant="caption"
      >
        點選整列即可打開詳情。D1–D5
        同樣適用於自助與公民開發。原訂基準不隨預測變動；重新定基準需保留核准人、核准日期與變更原因。
      </Typography>
      <Drawer
        open={isOpen}
        onClose={navigation.onClose}
        contentKey={contentKey}
      >
        {drawer ? (
          <HouseProjectDrawerContent
            projectId={drawer}
            onProject={push}
            navigation={navigation}
          />
        ) : null}
      </Drawer>
    </>
  )
}

export default function MilestonesPage() {
  return (
    <Suspense fallback={<PageHeader>專案與 D-gate</PageHeader>}>
      <MilestonesPageContent />
    </Suspense>
  )
}
