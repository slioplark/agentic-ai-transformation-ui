"use client"

import { formatDate, getProjectById, projectStatus, type ProjectData } from "@(control)/data/projects/projects.mock"
import HouseDrawerCard from "@(control)/house/components/HouseDrawerCard/HouseDrawerCard"
import DeploymentStages, { completedStages, stageLabels } from "@app/components/DeploymentStages/DeploymentStages"
import Drawer from "@app/components/Drawer/Drawer"
import useDrawerStack from "@app/components/Drawer/useDrawerStack"
import HouseProjectDrawerContent from "@app/components/HouseProjectDrawerContent/HouseProjectDrawerContent"
import StatusChip from "@app/components/StatusChip/StatusChip"
import Box from "@mui/material/Box"
import Collapse from "@mui/material/Collapse"
import Typography from "@mui/material/Typography"
import { useState } from "react"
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
const statusLabels = {
  error: "延誤 / 阻塞",
  warning: "有風險",
  success: "依計畫",
} as const
const aiInfraProjects = aiInfraIds.map((id) => getProjectById(id)!)

function AiInfraCard({ onOpen, project }: { onOpen: (project: ProjectData) => void; project: ProjectData }) {
  const status = projectStatus(project)
  const completed = completedStages(project)
  const deployment = project.deployment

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
          <DeploymentStages project={project} />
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
  const { drawer, contentKey, isOpen, navigation, open, push } = useDrawerStack<Detail>()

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
          <HouseProjectDrawerContent
            projectId={drawer.projectId}
            onProject={pushProject}
            navigation={navigation}
          />
        ) : null}
      </Drawer>
    </>
  )
}
