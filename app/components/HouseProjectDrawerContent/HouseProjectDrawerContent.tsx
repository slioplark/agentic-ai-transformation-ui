import DigitalGateCard from "@(control)/components/DigitalGateCard"
import RelatedProjectsCard from "@(control)/components/RelatedProjectsCard"
import {
  actualProgress,
  daysBetween,
  dependencies,
  downstreamProjects,
  formatDate,
  getProjectById,
  plannedProgress,
  projects,
  projectStatus,
  snapshot,
  type ProjectData,
} from "@(control)/data/projects/projects.mock"
import DeploymentProgress from "@app/components/DeploymentProgress/DeploymentProgress"
import type { DrawerNavigation } from "@app/components/Drawer/DrawerHeaderActions"
import PaperCard from "@app/components/PaperCard/PaperCard"
import StatusChip from "@app/components/StatusChip/StatusChip"
import ThresholdProgress from "@app/components/ThresholdProgress/ThresholdProgress"
import Box from "@mui/material/Box"
import Chip from "@mui/material/Chip"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import type { ReactNode } from "react"
import styles from "./HouseProjectDrawerContent.module.css"
import HouseProjectDrawerHeader from "./HouseProjectDrawerHeader"

const labels = {
  error: "延誤 / 阻塞",
  warning: "有風險",
  success: "依計畫",
} as const

export { DeploymentProgress }

function getNextCommitment(gates: ProjectData["gates"]) {
  const next = gates.find((gate) => !gate.is_done)
  if (!next) {
    return gates.every((gate) => gate.is_done === true) ? "已通過 D5；進入效益與採用追蹤。" : ""
  }
  return `下一承諾：${next.gate_name}${next.baseline_date ? ` · 原訂 ${formatDate(next.baseline_date)}` : ""}${next.forecast_date ? ` / 預測 ${formatDate(next.forecast_date)}` : ""}`
}

export default function HouseProjectDrawerContent({
  summary,
  details,
  projectId,
  navigation,
  onProject,
}: {
  summary?: ReactNode
  details?: ReactNode
  projectId: string
  navigation: DrawerNavigation
  onProject: (projectId: string) => void
}) {
  const project = getProjectById(projectId)

  if (!project) return null

  const status = projectStatus(project)
  const actual = actualProgress(project)
  const planned = plannedProgress(project)
  const nextCommitment = getNextCommitment(project.gates)
  const gateRows = project.gates.map((gate) => {
    const date = gate.is_done && gate.accepted_date ? gate.accepted_date : gate.forecast_date

    return {
      ...gate,
      baselineDisplay: gate.baseline_date ? formatDate(gate.baseline_date) : "",
      forecastDisplay: date?.trim() ? `${formatDate(date)} ${gate.is_done ? "實際" : "預測"}` : "",
    }
  })
  const upstream = (dependencies[project.project_id] || []).flatMap((id) =>
    projects.filter((item) => item.project_id === id),
  )
  const downstream = downstreamProjects(project.project_id)
  const attainment =
    project.kpi_actual == null ||
    project.kpi_baseline == null ||
    project.kpi_target == null ||
    project.kpi_target === project.kpi_baseline
      ? null
      : Math.round(
          Math.max(
            0,
            Math.min(1, (project.kpi_actual - project.kpi_baseline) / (project.kpi_target - project.kpi_baseline)),
          ) * 100,
        )
  return (
    <>
      <HouseProjectDrawerHeader
        project={project}
        navigation={navigation}
      />
      <Stack
        sx={{ mx: "5px" }}
        gap={0.5}
        alignItems="flex-start"
      >
        <Stack
          gap={0.5}
          flexWrap="wrap"
          direction="row"
          alignItems="center"
        >
          <Typography variant="h4">{project.name}</Typography>
          <StatusChip
            label={labels[status]}
            color={status}
          />
        </Stack>
        <Typography
          color="text.secondary"
          variant="body2"
        >
          {project.project}
        </Typography>
        {project.updated && daysBetween(project.updated, snapshot) > 7 ? (
          <Chip
            size="small"
            label="資料待更新"
          />
        ) : null}
      </Stack>
      {summary ?? (
        <Box className={styles.summary}>
          <PaperCard>
            <Typography
              color="text.secondary"
              variant="caption"
            >
              單一執行 owner
            </Typography>
            <Typography variant="h6">{project.owner}</Typography>
            <Typography
              color="text.secondary"
              variant="caption"
            >
              Sponsor：{project.sponsor}
            </Typography>
          </PaperCard>
          <PaperCard>
            <Typography
              color="text.secondary"
              variant="caption"
            >
              D-gate 已驗收 / 截至當日計畫
            </Typography>
            <Stack gap={0.5}>
              <Typography variant="h6">
                {actual}% / {planned}%
              </Typography>
              <ThresholdProgress
                color={status}
                value={actual}
                threshold={planned}
              />
            </Stack>
          </PaperCard>
          <PaperCard>
            <Typography
              color="text.secondary"
              variant="caption"
            >
              專案 KPI · {project.kpi_name}
            </Typography>
            <Typography variant="h6">
              {project.kpi_actual == null ? "尚未量測" : `${project.kpi_actual} ${project.kpi_unit ?? ""}`}
            </Typography>
            <Typography
              color="text.secondary"
              variant="caption"
            >
              基準 {project.kpi_baseline} → 目標 {project.kpi_target} {project.kpi_unit}
              {attainment === null ? "" : ` · 達成 ${attainment}%`}
            </Typography>
          </PaperCard>
          <PaperCard>
            <Typography
              color="text.secondary"
              variant="caption"
            >
              下游影響
            </Typography>
            <Typography variant="h6">{downstream.length} 項工作依賴此項</Typography>
            <Typography
              color="text.secondary"
              variant="caption"
            >
              {project.updated ? `${formatDate(project.updated)} 更新 · ` : ""}
              預算 NT${project.budget}M / 支出 {project.spent}M
            </Typography>
          </PaperCard>
        </Box>
      )}
      {details ?? (
        <>
          <PaperCard>
            <Stack
              gap={0.5}
              direction="row"
              alignItems="center"
            >
              <Typography variant="h4">負責人最新填報</Typography>
              <Chip
                size="small"
                label={project.reportedAt ? "已填報" : "尚未人工填報"}
              />
            </Stack>
            <Stack gap={0.5}>
              <Typography
                color="text.secondary"
                variant="caption"
              >
                以下專案資料為示範，請負責人確認並更新。
              </Typography>
              <Typography variant="body2">{project.summary}</Typography>
              {project.next_action ? <Typography variant="body2">下一步：{project.next_action}</Typography> : null}
              {project.risk_block_reason ? (
                <Typography variant="body2">
                  風險／阻塞：{project.risk_block_reason}
                  {project.risk_resolution_date ? ` · 預計解除 ${project.risk_resolution_date}` : ""}
                </Typography>
              ) : null}
              {project.decision_request ? (
                <Typography variant="body2">
                  待決策：{project.decision_request} · {project.decision_maker} / {project.decision_due_date}
                </Typography>
              ) : null}
            </Stack>
          </PaperCard>
          <DeploymentProgress project={project} />
          <PaperCard>
            <Typography variant="h4">下一步與復原計畫</Typography>
            <Stack gap={0.5}>
              <Typography variant="body2">{project.issue}</Typography>
              <Typography variant="body2">
                {project.risk_level !== 0
                  ? `解除責任：${project.owner}；先完成跨單位議題確認與驗證，再更新可承諾的交付日。`
                  : "依原計畫完成下一關卡，由 owner 提交驗收證據。"}
              </Typography>
              <Typography
                color="text.secondary"
                variant="caption"
              >
                {nextCommitment}
              </Typography>
            </Stack>
          </PaperCard>
          <DigitalGateCard
            gates={gateRows}
            caption="權重總和 100% · 來源：示範資料；尚未串接 DTO tracking sheet"
          />
          <RelatedProjectsCard
            project={project}
            upstream={upstream}
            downstream={downstream}
            onProject={onProject}
          />
        </>
      )}
    </>
  )
}
