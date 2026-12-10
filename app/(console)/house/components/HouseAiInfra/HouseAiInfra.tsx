"use client"

import { formatDate, getProjectById, projectStatus, type ProjectData } from "@(control)/data/projects/projects.mock"
import HouseDrawerCard from "@(control)/house/components/HouseDrawerCard/HouseDrawerCard"
import Drawer from "@app/components/Drawer/Drawer"
import useDrawerStack from "@app/components/Drawer/useDrawerStack"
import ProjectDrawerContent from "@app/components/ProjectDrawerContent/ProjectDrawerContent"
import StatusChip from "@app/components/StatusChip/StatusChip"
import Box from "@mui/material/Box"
import Collapse from "@mui/material/Collapse"
import Typography from "@mui/material/Typography"
import { useEffect, useState } from "react"
import pageStyles from "../../page.module.css"
import styles from "./HouseAiInfra.module.css"

const aiInfraIds = [
  "agentic-flow",
  "ai-enabled",
  "apim",
  "agent-orchestration",
  "ai-core",
  "ai-ready",
  "software-defined",
] as const
const stageLabels = ["完成平台選型", "治理框架導入與平台建置", "整合上下游平台", "平台試營運", "擴大受治理之執行"]
const firstQuarter = 2026 * 4 + 3
const quartersPerWindow = stageLabels.length - 1
const statusLabels = {
  error: "延誤 / 阻塞",
  warning: "有風險",
  success: "依計畫",
} as const
const aiInfraProjects = aiInfraIds.map((id) => getProjectById(id)!)

function getCurrentQuarter() {
  const date = new Date()
  return date.getFullYear() * 4 + Math.floor(date.getMonth() / 3)
}

function completedStages(project: ProjectData) {
  const deployment = project.deployment
  const completed = deployment?.done === undefined ? Math.floor((deployment?.actual ?? 0) / 20) : deployment.done
  return Math.min(stageLabels.length, Math.max(0, completed))
}

function getStageState(
  index: number,
  currentStageIndex: number | null,
  displayedStageIndex: number | null,
  status: ReturnType<typeof projectStatus>,
) {
  if (currentStageIndex === null) return undefined
  if (index < currentStageIndex) return styles.complete
  if (index === currentStageIndex) return status === "success" ? styles.complete : styles.late
  return index === displayedStageIndex ? styles.next : undefined
}

function AiInfraCard({
  onOpen,
  project,
  currentStageIndex,
  windowStartOffset,
}: {
  onOpen: (project: ProjectData) => void
  project: ProjectData
  currentStageIndex: number | null
  windowStartOffset: number
}) {
  const deployment = project.deployment
  const completed = completedStages(project)
  const status = projectStatus(project)
  const nextQuarterIndex = currentStageIndex === null ? null : currentStageIndex + 1
  const displayedStageIndex =
    status === "success" && nextQuarterIndex !== null && completed > windowStartOffset + nextQuarterIndex
      ? nextQuarterIndex
      : currentStageIndex
  const delayed = deployment ? deployment.fc > deployment.base : false
  const nextStage = stageLabels[completed]
  const detailClassName = delayed ? `${styles.stageDetail} ${styles.delayed}` : styles.stageDetail

  return (
    <HouseDrawerCard
      onClick={() => onOpen(project)}
      className={styles.card}
    >
      <Box className={styles.cardHeader}>
        <Typography variant="subtitle2">{project.name}</Typography>
        <StatusChip
          label={statusLabels[status]}
          color={status}
        />
      </Box>
      {deployment ? (
        <>
          <Box className={styles.stageProgress}>
            <Box className={styles.segments}>
              {stageLabels.map((label, index) => {
                const state = getStageState(index, currentStageIndex, displayedStageIndex, status)
                const segmentClassName = state ? `${styles.segment} ${state}` : styles.segment
                return (
                  <Box
                    key={label}
                    className={segmentClassName}
                  />
                )
              })}
            </Box>
            <Box className={styles.stageLabels}>
              {stageLabels.map((label, index) => (
                <Typography
                  key={label}
                  variant="caption"
                  className={index === displayedStageIndex ? styles.currentLabel : undefined}
                >
                  {label}
                </Typography>
              ))}
            </Box>
          </Box>
          <Typography
            variant="caption"
            className={detailClassName}
          >
            {nextStage
              ? `下一階段：${nextStage} · 原訂 ${formatDate(deployment.base)}${delayed ? ` → 預測 ${formatDate(deployment.fc)}` : ""}`
              : "已全面部署"}
          </Typography>
        </>
      ) : (
        <Typography
          variant="caption"
          className={styles.stageDetail}
        >
          尚未規劃部署階段
        </Typography>
      )}
    </HouseDrawerCard>
  )
}

type Detail = { type: "project"; projectId: string }

export default function HouseAiInfra() {
  const [expanded, setExpanded] = useState(true)
  const [currentQuarter, setCurrentQuarter] = useState<number | null>(null)
  const { drawer, contentKey, isOpen, navigation, open, push } = useDrawerStack<Detail>()

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Read the browser's local time after hydration.
    setCurrentQuarter(getCurrentQuarter())
  }, [])

  const quarterOffset = currentQuarter === null ? null : Math.max(0, currentQuarter - firstQuarter)
  const windowStartOffset =
    quarterOffset === null ? 0 : Math.max(0, Math.floor((quarterOffset - 1) / quartersPerWindow)) * quartersPerWindow
  const currentStageIndex = quarterOffset === null ? null : quarterOffset - windowStartOffset
  const openProject = (project: ProjectData) => {
    open({ type: "project", projectId: project.id })
  }
  const pushProject = (projectId: string) => push({ type: "project", projectId })

  return (
    <>
      <Box
        component="section"
        className={pageStyles.section}
      >
        <Box
          className={pageStyles.heading}
          onClick={() => setExpanded((current) => !current)}
          sx={{ bgcolor: "primary.main", color: "common.white" }}
        >
          <Typography variant="h6">AI Infrastructure</Typography>
        </Box>
        <Collapse
          in={expanded}
          timeout="auto"
        >
          <Box className={styles.cards}>
            {aiInfraProjects.map((project) => (
              <AiInfraCard
                key={project.id}
                onOpen={openProject}
                project={project}
                currentStageIndex={currentStageIndex}
                windowStartOffset={windowStartOffset}
              />
            ))}
          </Box>
        </Collapse>
      </Box>
      <Drawer
        open={isOpen}
        onClose={navigation.onClose}
        contentKey={contentKey}
      >
        {drawer?.type === "project" ? (
          <ProjectDrawerContent
            projectId={drawer.projectId}
            onProject={pushProject}
            navigation={navigation}
          />
        ) : null}
      </Drawer>
    </>
  )
}
