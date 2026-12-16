"use client"

import { projectStatus, type ProjectData } from "@(control)/data/projects/projects.mock"
import Box from "@mui/material/Box"
import Typography from "@mui/material/Typography"
import { useEffect, useState } from "react"
import styles from "./DeploymentStages.module.css"

const stageLabelLines = [
  "完成\n平台選型",
  "治理框架導入\n與平台建置",
  "整合\n上下游平台",
  "平台\n試營運",
  "擴大\n受治理之執行",
]
export const stageLabels = stageLabelLines.map((label) => label.replace("\n", ""))
const firstQuarter = 2026 * 4 + 3
const quartersPerWindow = stageLabels.length - 1

export function completedStages(project: ProjectData) {
  const completed = Math.floor((project.deploy_actual ?? 0) / 20)
  return Math.min(stageLabels.length, Math.max(0, completed))
}

export default function DeploymentStages({
  status: statusOverride,
  project,
}: {
  status?: ReturnType<typeof projectStatus>
  project: ProjectData
}) {
  const [currentQuarter, setCurrentQuarter] = useState<number | null>(null)

  useEffect(() => {
    const date = new Date()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Read the browser's local time after hydration.
    setCurrentQuarter(date.getFullYear() * 4 + Math.floor(date.getMonth() / 3))
  }, [])

  const quarterOffset = currentQuarter === null ? null : Math.max(0, currentQuarter - firstQuarter)
  const windowStartOffset =
    quarterOffset === null ? 0 : Math.max(0, Math.floor((quarterOffset - 1) / quartersPerWindow)) * quartersPerWindow
  const currentStageIndex = quarterOffset === null ? null : quarterOffset - windowStartOffset
  const status = statusOverride ?? projectStatus(project)
  const nextQuarterIndex = currentStageIndex === null ? null : currentStageIndex + 1
  const displayedStageIndex =
    status === "success" && nextQuarterIndex !== null && completedStages(project) > windowStartOffset + nextQuarterIndex
      ? nextQuarterIndex
      : currentStageIndex

  return (
    <Box className={styles.stageProgress}>
      <Box className={styles.segments}>
        {stageLabels.map((label, index) => {
          const state =
            currentStageIndex === null
              ? undefined
              : index < currentStageIndex
                ? styles.complete
                : index === currentStageIndex
                  ? status === "success"
                    ? styles.complete
                    : styles.late
                  : index === displayedStageIndex
                    ? styles.next
                    : undefined
          return (
            <Box
              key={label}
              className={state ? `${styles.segment} ${state}` : styles.segment}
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
            {stageLabelLines[index]}
          </Typography>
        ))}
      </Box>
    </Box>
  )
}
