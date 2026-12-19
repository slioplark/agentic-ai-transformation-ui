import type { Report, ReportSave } from "@lib/api/reports"
import type { ReportFormValues } from "./report-form.types"

export const reportGates = [
  { gate_code: "D1", gate_name: "D1 · 範疇與基準核定", weight_percent: 10 },
  { gate_code: "D2", gate_name: "D2 · 設計與權限就緒", weight_percent: 20 },
  { gate_code: "D3", gate_name: "D3 · 開發與整合", weight_percent: 25 },
  { gate_code: "D4", gate_name: "D4 · 試點與品質驗證", weight_percent: 25 },
  { gate_code: "D5", gate_name: "D5 · 上線驗收與移交", weight_percent: 20 },
] as const

export function hasInvalidReportGates(report?: Report | null): boolean {
  const codes = new Set<string>()
  return (report?.gates ?? []).some((gate) => {
    const code = gate.gate_code?.trim().toUpperCase()
    if (!code || !reportGates.some((definition) => definition.gate_code === code) || codes.has(code)) return true
    codes.add(code)
    return false
  })
}

export function getReportDefaultValues(report?: Report | null): ReportFormValues {
  const values: Partial<Report> = { ...report }
  delete values.report_id
  delete values.created_at
  delete values.created_by
  delete values.project_id

  return {
    ...values,
    gates: reportGates.map((definition) => {
      const gate = report?.gates.find((item) => item.gate_code?.trim().toUpperCase() === definition.gate_code)
      const { gate_id, is_done, evidence, first_pass, accepted_date, baseline_date, forecast_date } = gate ?? {}
      return {
        gate_id,
        is_done,
        evidence,
        gate_code: definition.gate_code,
        first_pass,
        accepted_date,
        baseline_date,
        forecast_date,
      }
    }),
    tasks: (report?.tasks ?? []).map((task) => {
      const fields: Partial<Report["tasks"][number]> = { ...task }
      delete fields.report_id
      delete fields.sort_order
      return fields
    }),
  }
}

export function toReportSave(userId: string | undefined, values: ReportFormValues): ReportSave {
  return {
    ...values,
    created_by: userId,
  }
}
