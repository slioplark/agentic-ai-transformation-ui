import type { FormRowConfig } from "@app/components/FormFields/FormFields"
import type { ReportFormValues } from "../../report-form.types"

const percentageRules = {
  min: { value: 0, message: "請輸入 0–100 的整數" },
  max: { value: 100, message: "請輸入 0–100 的整數" },
  validate: (value: unknown) =>
    value == null || (typeof value === "number" && Number.isInteger(value)) || "請輸入 0–100 的整數",
}

export const deploymentConfigs: FormRowConfig<ReportFormValues>[] = [
  {
    fields: [
      {
        type: "number",
        name: "deploy_actual",
        label: "實際部署進度（%）",
        rules: percentageRules,
      },
      {
        type: "number",
        name: "deploy_plan",
        label: "計畫部署進度（%）",
        rules: percentageRules,
      },
    ],
  },
  {
    fields: [
      { type: "date", name: "deploy_baseline_date", label: "原訂完成日期" },
      { type: "date", name: "deploy_forecast_date", label: "預測完成日期" },
    ],
  },
]
