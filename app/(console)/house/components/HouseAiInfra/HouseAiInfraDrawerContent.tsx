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
import HouseProjectDrawerHeader from "@app/components/HouseProjectDrawerContent/HouseProjectDrawerHeader"
import PaperCard from "@app/components/PaperCard/PaperCard"
import StatusChip from "@app/components/StatusChip/StatusChip"
import ThresholdProgress from "@app/components/ThresholdProgress/ThresholdProgress"
import type { Report, ReportGateFields } from "@lib/api/reports"
import Box from "@mui/material/Box"
import Chip from "@mui/material/Chip"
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
        : null,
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

  const isLoading = reportResult.isLoading
  const isProgressUnavailable = isLoading || !!reportResult.error
  const report = reportResult.error ? undefined : reportResult.data
  const missingValue = "—"
  const loadingValue = <Skeleton width="100%" />

  const reportDate = (value: string | null | undefined) => (value?.trim() ? formatDate(value) : missingValue)
  const reportValue = (value: string | number | null | undefined) =>
    isLoading ? loadingValue : value == null || (typeof value === "string" && !value.trim()) ? missingValue : value

  const gates = getReportedGates(report)
  const gateRows = gates.map((gate) => {
    const date = gate.is_done ? gate.accepted_date : gate.forecast_date

    return {
      ...gate,
      evidence: reportValue(gate.evidence),
      baselineDisplay: reportDate(gate.baseline_date),
      forecastDisplay: date?.trim() ? `${formatDate(date)} ${gate.is_done ? "實際" : "預測"}` : missingValue,
    }
  })
  const status = getReportStatus(gates, today, report)
  const { actual, planned } = getReportProgress(gates, today)
  const nextCommitment = isProgressUnavailable
    ? `下一承諾：${missingValue}`
    : getNextCommitment(gates, missingValue, reportDate)
  const updated = /^\d{4}-\d{2}-\d{2}/.test(report?.created_at ?? "") ? report?.created_at?.slice(0, 10) : null
  const upstream = (dependencies[project.project_id] || []).flatMap((id) =>
    projects.filter((item) => item.project_id === id),
  )
  const downstream = downstreamProjects(project.project_id)
  const attainment =
    report?.kpi_actual == null ||
    report.kpi_baseline == null ||
    report.kpi_target == null ||
    report.kpi_target === report.kpi_baseline
      ? null
      : Math.round(
          Math.max(
            0,
            Math.min(1, (report.kpi_actual - report.kpi_baseline) / (report.kpi_target - report.kpi_baseline)),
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
        <PaperCard>
          <Typography
            color="text.secondary"
            variant="caption"
          >
            單一執行 owner
          </Typography>
          {isLoading ? loadingValue : <Typography variant="h6">{report?.owner}</Typography>}
          {isLoading ? (
            loadingValue
          ) : (
            <Typography
              color="text.secondary"
              variant="caption"
            >
              Sponsor：{report?.sponsor || missingValue}
            </Typography>
          )}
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
              {isLoading
                ? loadingValue
                : isProgressUnavailable
                  ? missingValue
                  : `${actual == null ? missingValue : `${actual}%`} / ${planned == null ? missingValue : `${planned}%`}`}
            </Typography>
            {isProgressUnavailable || actual == null ? null : (
              <ThresholdProgress
                color={status}
                value={actual}
                threshold={planned ?? undefined}
              />
            )}
          </Stack>
        </PaperCard>
        <PaperCard>
          <Typography
            color="text.secondary"
            variant="caption"
          >
            專案 KPI{report?.kpi_name && ` · ${report?.kpi_name}`}
          </Typography>
          {isLoading ? (
            loadingValue
          ) : (
            <Typography variant="h6">
              {report?.kpi_actual || 0} {report?.kpi_unit}
            </Typography>
          )}
          {isLoading ? (
            loadingValue
          ) : (
            <Typography
              color="text.secondary"
              variant="caption"
            >
              基準 {report?.kpi_baseline || missingValue} → 目標 {report?.kpi_target || missingValue}{" "}
              {report?.kpi_unit || missingValue}
              {attainment === null ? "" : ` · 達成 ${attainment}%`}
            </Typography>
          )}
        </PaperCard>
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
              更新：{updated ? formatDate(updated) : missingValue} · 預算 NT${project.budget}M / 支出 {project.spent}M
            </Typography>
          )}
        </PaperCard>
      </Box>
      <>
        <PaperCard>
          <Stack
            gap={0.5}
            direction="row"
            alignItems="center"
          >
            <Typography variant="h4">負責人最新填報</Typography>
            {!reportResult.error && (
              <StatusChip
                color={report ? "success" : "warning"}
                label={report ? "已填報" : "尚未人工填報"}
              />
            )}
          </Stack>
          <Stack gap={0.5}>
            {isLoading ? loadingValue : <Typography variant="body2">{report?.summary}</Typography>}
            {isLoading ? (
              loadingValue
            ) : (
              <Typography variant="body2">下一步：{report?.next_action || missingValue}</Typography>
            )}
            {isLoading ? (
              loadingValue
            ) : (
              <Typography variant="body2">風險／阻塞：{report?.risk_block_reason || missingValue}</Typography>
            )}
            {isLoading ? (
              loadingValue
            ) : (
              <Typography variant="body2">預計解除：{report?.risk_resolution_date || missingValue}</Typography>
            )}
            {isLoading ? (
              loadingValue
            ) : (
              <Typography variant="body2">
                待決策：{report?.decision_request || missingValue} / {report?.decision_due_date || missingValue}
              </Typography>
            )}
          </Stack>
        </PaperCard>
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
            <Typography
              color="text.secondary"
              variant="caption"
            >
              {isLoading ? loadingValue : nextCommitment}
            </Typography>
          </Stack>
        </PaperCard>
        <DigitalGateCard
          gates={gateRows}
          caption="權重總和 100% · 關卡資料來自最新報告"
          isLoading={isLoading}
          isUnavailable={isProgressUnavailable}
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
