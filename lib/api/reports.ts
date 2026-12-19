import { api, ApiError } from "@lib/api/client"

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

export type ReportTaskUpdate = ReportTaskFields & { task_id?: string | null }

export type ReportGateUpdate = ReportGateFields & { gate_id?: string | null }

type ReportFields = {
  owner?: string | null
  sponsor?: string | null
  summary?: string | null
  kpi_name?: string | null
  kpi_unit?: string | null
  kpi_actual?: number | null
  kpi_target?: number | null
  risk_level?: number | null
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

export type ReportSave = ReportFields & {
  gates?: ReportGateUpdate[] | null
  tasks?: ReportTaskUpdate[] | null
  created_by?: string | null
}

export type Report = ReportFields & {
  gates: (ReportGateFields & { gate_id: string; report_id: string | null; sort_order: number | null })[]
  tasks: (ReportTaskFields & { task_id: string; report_id: string | null; sort_order: number | null })[]
  report_id: string
  created_at: string | null
  created_by: string | null
  project_id: string
}

export function reportPath(projectId: string): string {
  return `/api/reports/${encodeURIComponent(projectId)}`
}

export async function getReport(projectId: string): Promise<Report | null> {
  try {
    return await api.get<Report>(reportPath(projectId))
  } catch (error) {
    if (error instanceof ApiError && error.status === 404 && error.message === "report not found") return null
    throw error
  }
}

export function saveReport(payload: ReportSave, projectId: string): Promise<Report> {
  return api.patch<Report>(reportPath(projectId), payload)
}
