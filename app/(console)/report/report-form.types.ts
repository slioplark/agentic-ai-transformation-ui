import type projectsData from "@(control)/data/projects/projects.mock.json"
import type { TaskLevel } from "@(control)/house/data/house.mock"

type NumberValue = number | ""

export type ReportProject = (typeof projectsData.projects)[number]

export type ReportFormValues = {
  risk: string
  owner: string
  tasks: { due: string; note: string; title: string; status: string; assignee: string }[]
  sponsor: string
  summary: string
  blocker: string
  kpiName: string
  kpiUnit: string
  migrate: NumberValue
  topTasks: { title: string; level: TaskLevel }[]
  unblockBy: string
  kpiTarget: NumberValue
  kpiActual: NumberValue
  nextAction: string
  milestones: {
    done: boolean
    baseline: string
    forecast: string
    accepted: string
    evidence: string
    firstPass: string
  }[]
  deployment: {
    fc: string
    plan: NumberValue
    base: string
    actual: NumberValue
  } | null
  description: string
  decisionDue: string
  kpiBaseline: NumberValue
  kpiMeasured: boolean
  kpiEvidence: string
  decisionMaker: string
  decisionRequest: string
}
