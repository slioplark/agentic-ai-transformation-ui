import type { ReportGateUpdate, ReportSave, ReportTaskUpdate } from "@lib/api/reports"

export type ReportFormValues = ReportSave & {
  gates: ReportGateUpdate[]
  tasks: ReportTaskUpdate[]
}
