import type { ReportCreate, ReportGateFields, ReportTaskFields } from "@lib/api/reports"

export type ReportFormValues = ReportCreate & {
  gates: ReportGateFields[]
  tasks: ReportTaskFields[]
}
