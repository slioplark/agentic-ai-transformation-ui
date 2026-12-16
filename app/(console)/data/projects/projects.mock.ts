import { overviewSnapshot } from "@(control)/(overview)/data/overview.mock"
import type { ReportCreate, ReportGateFields } from "@lib/api/reports"
import data from "./projects.mock.json"

export type Milestone = ReportGateFields & {
  gate_name: string
  weight_percent: number
}

type MockMilestone = Milestone & {
  baseline_date: string
  forecast_date: string
}

export type ProjectData = Omit<ReportCreate, "gates"> & {
  area: string
  name: string
  spent: number
  hours: number
  issue: string
  owner: string
  gates: MockMilestone[]
  budget: number
  project: string
  sponsor: string
  summary: string
  updated: string
  kpi_name: string
  kpi_unit: string
  kpi_actual: number | null
  kpi_target: number
  project_id: string
  risk_level: number
  reportedAt: string | null
  deploy_plan: number | null
  next_action: string
  kpi_baseline: number
  kpi_evidence: string
  kpi_measured: boolean
  deploy_actual: number | null
  decision_maker: string
  decision_request: string
  decision_due_date: string | null
  risk_block_reason: string
  deploy_baseline_date: string | null
  deploy_forecast_date: string | null
  risk_resolution_date: string | null
}

export const projects: readonly ProjectData[] = data.projects
export const dependencies: Record<string, string[]> = data.dependency
export const redeployTo: Record<string, string> = data.redeployTo
export const redeployHours: Record<string, number> = data.redeployHrs
export const snapshot = overviewSnapshot.asOf.replaceAll("/", "-")
const horizon = "2026-10-30"
export const upcoming = projects
  .flatMap((project) =>
    project.gates
      .filter((gate) => !gate.is_done && gate.baseline_date >= snapshot && gate.baseline_date <= horizon)
      .map((gate) => ({ gate, project })),
  )
  .sort((a, b) => a.gate.baseline_date.localeCompare(b.gate.baseline_date))
export const formatDate = (date: string) => date.replaceAll("-", "/")
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000)
export const getProjectById = (id: string) => projects.find((project) => project.project_id === id)
export const actualProgress = (project: ProjectData) =>
  project.gates.filter((gate) => gate.is_done).reduce((sum, gate) => sum + gate.weight_percent, 0)
export const plannedProgress = (project: ProjectData) =>
  project.gates.filter((gate) => gate.baseline_date <= snapshot).reduce((sum, gate) => sum + gate.weight_percent, 0)
type ProjectStatusInput = Pick<ReportCreate, "deploy_baseline_date" | "deploy_forecast_date"> & {
  gates: (Pick<ReportGateFields, "is_done"> & { baseline_date: string; forecast_date: string })[]
  risk_level: number
}

export function projectStatus(project: ProjectStatusInput, asOf = snapshot) {
  const late = Math.max(
    0,
    project.deploy_baseline_date && project.deploy_forecast_date
      ? daysBetween(project.deploy_baseline_date, project.deploy_forecast_date)
      : 0,
    ...project.gates
      .filter((gate) => !gate.is_done)
      .map((gate) =>
        Math.max(
          daysBetween(gate.baseline_date, gate.forecast_date),
          gate.baseline_date < asOf ? daysBetween(gate.baseline_date, asOf) : 0,
        ),
      ),
  )
  return project.risk_level === 2 || late > 7 ? "error" : project.risk_level === 1 || late > 0 ? "warning" : "success"
}
export function downstreamProjects(id: string) {
  const found = new Set<string>()
  const queue = [id]
  while (queue.length) {
    const current = queue.shift()!
    for (const [child, parents] of Object.entries(dependencies)) {
      if (parents.includes(current) && child !== id && !found.has(child)) {
        found.add(child)
        queue.push(child)
      }
    }
  }
  return projects.filter((project) => found.has(project.project_id))
}
