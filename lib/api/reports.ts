import { api } from "@lib/api/client"

export type ReportTaskFields = {
  note?: string | null
  title?: string | null
  status?: string | null
  assignee?: string | null
  due_date?: string | null
}

export type ReportGateFields = {
  is_done?: boolean | null
  evidence?: string | null
  gate_code?: string | null
  first_pass?: boolean | null
  accepted_date?: string | null
  baseline_date?: string | null
  forecast_date?: string | null
}

type ReportFields = {
  owner?: string | null
  sponsor?: string | null
  summary?: string | null
  kpi_name?: string | null
  kpi_unit?: string | null
  kpi_actual?: number | null
  kpi_target?: number | null
  risk_level?: number | null
  project_id?: string | null
  deploy_plan?: number | null
  description?: string | null
  next_action?: string | null
  kpi_baseline?: number | null
  kpi_evidence?: string | null
  kpi_measured?: boolean | null
  deploy_actual?: number | null
  decision_maker?: string | null
  decision_request?: string | null
  decision_due_date?: string | null
  risk_block_reason?: string | null
  deploy_baseline_date?: string | null
  deploy_forecast_date?: string | null
  risk_resolution_date?: string | null
}

export type ReportCreate = ReportFields & {
  gates?: ReportGateFields[]
  tasks?: ReportTaskFields[]
  created_by?: string | null
  project_id: string
}

export type ReportSummary = ReportFields & {
  report_id: string
  created_at: string | null
  created_by: string | null
}

export type Report = ReportSummary & {
  gates: (ReportGateFields & { gate_id: string; report_id: string | null; sort_order: number | null })[]
  tasks: (ReportTaskFields & { task_id: string; report_id: string | null; sort_order: number | null })[]
}

export const reportsPath = "/api/reports"

export function getReportLatest(projectId: string): Promise<Report | null> {
  return api.post<Report | null>(`${reportsPath}/latest`, { project_id: projectId })
}

export function getReportHistory(projectId: string): Promise<ReportSummary[]> {
  return api.post<ReportSummary[]>(`${reportsPath}/history`, { project_id: projectId })
}

export function getReport(reportId: string): Promise<Report> {
  return api.get<Report>(`${reportsPath}/${encodeURIComponent(reportId)}`)
}

export function createReport(payload: ReportCreate): Promise<Report> {
  return api.post<Report>(reportsPath, payload)
}
