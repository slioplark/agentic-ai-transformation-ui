import DigitalGateCard from "@(control)/components/DigitalGateCard"
import RelatedProjectsCard from "@(control)/components/RelatedProjectsCard"
import {
  dependencies,
  downstreamProjects,
  formatDate,
  getProjectById,
  projects,
  projectStatus,
  type ProjectData,
} from "@(control)/data/projects/projects.mock"
import { reportGates } from "@(control)/report/report-data"
import DeploymentProgress from "@app/components/DeploymentProgress/DeploymentProgress"
import type { DrawerNavigation } from "@app/components/Drawer/DrawerHeaderActions"
import PaperCard from "@app/components/PaperCard/PaperCard"
import ReportHeader from "@app/components/Report/ReportHeader"
import ReportKpi from "@app/components/Report/ReportKpi"
import ReportOwner from "@app/components/Report/ReportOwner"
import ReportRisk from "@app/components/Report/ReportRisk"
import StatusChip from "@app/components/StatusChip/StatusChip"
import ThresholdProgress from "@app/components/ThresholdProgress/ThresholdProgress"
import type { Report, ReportGateFields } from "@lib/api/reports"
import Box from "@mui/material/Box"
import Skeleton from "@mui/material/Skeleton"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import dayjs from "dayjs"
import styles from "@app/components/HouseProjectDrawerContent/HouseProjectDrawerContent.module.css"

type Gate = ReportGateFields & Pick<ProjectData["gates"][number], "gate_name" | "weight_percent">

const labels = {
  error: "延誤 / 阻塞",
  warning: "有風險",
  success: "依計畫",
} as const

const riskStatus: Partial<Record<number, "warning" | "error">> = {
  1: "warning",
  2: "error",
}

function getReportedGates(report: Report | null | undefined): Gate[] {
  return reportGates.map((definition) => {
    const matches = (report?.gates ?? []).filter(
      (item) => item.gate_code?.trim().toUpperCase() === definition.gate_code,
    )
    const reportedGate = matches.length === 1 ? matches[0] : undefined
    const reportedFields: Partial<Report["gates"][number]> = { ...reportedGate }

    for (const key of ["gate_id", "gate_code", "report_id", "sort_order"] as const) {
      delete reportedFields[key]
    }

    return {
      ...reportedFields,
      gate_name: definition.gate_name,
      weight_percent: definition.weight_percent,
    }
  })
}

function getReportStatus(gates: ReturnType<typeof getReportedGates>, today: string, report: Report | null | undefined) {
  const riskLevel = report?.risk_level
  if (riskLevel == null) return undefined
  if (!report?.deploy_baseline_date || !report.deploy_forecast_date) return riskStatus[riskLevel]

  const completeGates = gates.filter(
    (gate): gate is Gate & { baseline_date: string; forecast_date: string } =>
      !!gate.baseline_date && !!gate.forecast_date,
  )
  if (completeGates.length !== gates.length) return riskStatus[riskLevel]

  return projectStatus(
    {
      gates: completeGates,
      risk_level: riskLevel,
      deploy_baseline_date: report.deploy_baseline_date,
      deploy_forecast_date: report.deploy_forecast_date,
    },
    today,
  )
}

function getReportProgress(gates: ReturnType<typeof getReportedGates>, today: string) {
  const hasProgress = gates.some((gate) => gate.is_done || !!gate.baseline_date?.trim())

  return {
    actual: gates.reduce((sum, gate) => sum + (gate.is_done ? gate.weight_percent : 0), 0),
    planned: !hasProgress
      ? 0
      : gates.every((gate) => gate.baseline_date)
        ? gates.reduce(
            (sum, gate) => sum + (gate.baseline_date && gate.baseline_date <= today ? gate.weight_percent : 0),
            0,
          )
        : 0,
  }
}

function getNextCommitment(
  gates: ReturnType<typeof getReportedGates>,
  missingValue: string,
  reportDate: (value: string | null | undefined) => string,
) {
  const next = gates.find((gate) => !gate.is_done)
  if (!next) {
    if (gates.every((gate) => gate.is_done === true)) return "已通過 D5；進入效益與採用追蹤。"
    return `下一承諾：${missingValue}`
  }
  return `下一承諾：${next.gate_name} · 原訂 ${reportDate(next.baseline_date)} / 預測 ${reportDate(next.forecast_date)}`
}

export default function HouseAiInfraDrawerContent({
  projectId,
  navigation,
  reportResult,
  onProject,
}: {
  projectId: string
  navigation: DrawerNavigation
  reportResult: { data: Report | null | undefined; error: unknown; isLoading: boolean }
  onProject: (projectId: string) => void
}) {
  const today = dayjs().format("YYYY-MM-DD")
  const project = getProjectById(projectId)

  if (!project) return null

  const report = reportResult.data
  const isLoading = reportResult.isLoading
  const missingValue = "—"
  const loadingValue = <Skeleton width="100%" />

  const reportDate = (value: string | null | undefined) => (value?.trim() ? formatDate(value) : missingValue)

  const gates = getReportedGates(report)
  const status = getReportStatus(gates, today, report)
  const { actual, planned } = getReportProgress(gates, today)
  const nextCommitment = getNextCommitment(gates, missingValue, reportDate)
  const created = /^\d{4}-\d{2}-\d{2}/.test(report?.created_at ?? "") ? report?.created_at?.slice(0, 10) : null
  const upstream = (dependencies[project.project_id] || []).flatMap((id) =>
    projects.filter((item) => item.project_id === id),
  )
  const downstream = downstreamProjects(project.project_id)
  return (
    <>
      <ReportHeader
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
          {status && (
            <StatusChip
              label={labels[status]}
              color={status}
            />
          )}
        </Stack>
        {isLoading ? (
          loadingValue
        ) : (
          <Typography
            color="text.secondary"
            variant="body2"
          >
            {report?.description}
          </Typography>
        )}
      </Stack>
      <Box className={styles.summary}>
        <ReportOwner
          projectId={projectId}
          reportResult={reportResult}
        />
        <PaperCard>
          <Typography
            color="text.secondary"
            variant="caption"
          >
            D-gate 已驗收 / 截至當日計畫
          </Typography>
          <Stack gap={0.5}>
            <Typography variant="h6">{isLoading ? loadingValue : `${actual}% / ${planned}%`}</Typography>
            {!isLoading && (
              <ThresholdProgress
                color={status}
                value={actual}
                threshold={planned ?? undefined}
              />
            )}
          </Stack>
        </PaperCard>
        <ReportKpi
          projectId={projectId}
          reportResult={reportResult}
        />
        <PaperCard>
          <Typography
            color="text.secondary"
            variant="caption"
          >
            下游影響
          </Typography>
          <Typography variant="h6">{downstream.length} 項工作依賴此項</Typography>
          {isLoading ? (
            loadingValue
          ) : (
            <Typography
              color="text.secondary"
              variant="caption"
            >
              更新：{created ? formatDate(created) : missingValue} · 預算 NT${project.budget}M / 支出 {project.spent}M
            </Typography>
          )}
        </PaperCard>
      </Box>
      <>
        <ReportRisk
          projectId={projectId}
          reportResult={reportResult}
        />
        <DeploymentProgress project={project} />
        <PaperCard>
          <Typography variant="h4">下一步與復原計畫</Typography>
          <Stack gap={0.5}>
            {isLoading ? (
              loadingValue
            ) : (
              <>
                {report?.summary && <Typography variant="body2">{report?.summary}</Typography>}
                {report?.risk_block_reason && <Typography variant="body2">{report?.risk_block_reason}</Typography>}
                {report?.next_action && <Typography variant="body2">{report?.next_action}</Typography>}
              </>
            )}
            {isLoading ? (
              loadingValue
            ) : (
              <Typography
                color="text.secondary"
                variant="caption"
              >
                {nextCommitment}
              </Typography>
            )}
          </Stack>
        </PaperCard>
        <DigitalGateCard
          gates={gates}
          caption="權重總和 100% · 關卡資料來自最新報告"
          isLoading={isLoading}
          isUnavailable={isLoading}
        />
        <RelatedProjectsCard
          project={project}
          upstream={upstream}
          downstream={downstream}
          onProject={onProject}
        />
      </>
    </>
  )
}
