import projectsData from "@(control)/data/projects/projects.mock.json"
import { domainHubs, insights } from "@(control)/house/data/house.mock"
import type { ReportFormValues, ReportProject } from "./report-form.types"

export function getReportProject(projectId: string) {
  return projectsData.projects.find((project) => project.id === projectId && project.area !== "Domain Hubs")
}

export function getReportDefaultValues(project: ReportProject): ReportFormValues {
  const insight = insights.find((item) => item.id === project.id)
  const hub = domainHubs.find((item) => item.id === project.id)

  return {
    ...project,
    risk: String(project.risk),
    tasks: [],
    kpiName: project.projectKpi.name,
    kpiUnit: project.projectKpi.unit,
    migrate: hub?.migrate ?? 0,
    topTasks: insight?.tasks.map((task) => ({ title: task.name, level: task.level })) ?? [],
    kpiTarget: project.projectKpi.target,
    kpiActual: project.projectKpi.actual ?? "",
    milestones: project.milestones.map((gate) => ({
      done: gate.done,
      baseline: gate.baseline,
      forecast: gate.forecast,
      accepted: gate.accepted ?? "",
      evidence: gate.evidence,
      firstPass: gate.firstPass === null ? "" : gate.firstPass ? "yes" : "no",
    })),
    deployment: project.deployment ? { ...project.deployment } : null,
    description: project.project,
    kpiBaseline: project.projectKpi.baseline,
    kpiMeasured: project.projectKpi.measured,
    kpiEvidence: project.projectKpi.evidence,
  }
}
