import type { FormRowConfig } from "@app/components/FormFields/FormFields"
import type { ReportFormValues } from "../../report-form.types"

const percentageRules = {
  min: { value: 0, message: "請輸入 0–100 的整數" },
  max: { value: 100, message: "請輸入 0–100 的整數" },
  validate: (value: unknown) => (typeof value === "number" && Number.isInteger(value)) || "請輸入 0–100 的整數",
}

export const deploymentConfigs: FormRowConfig<ReportFormValues>[] = [
  {
    fields: [
      {
        type: "number",
        name: "deployment.actual",
        label: "實際部署進度（%）",
        rules: percentageRules,
        required: true,
      },
      {
        type: "number",
        name: "deployment.plan",
        label: "計畫部署進度（%）",
        rules: percentageRules,
        required: true,
      },
    ],
  },
  {
    fields: [
      { type: "date", name: "deployment.base", label: "原訂完成日期", required: true },
      { type: "date", name: "deployment.fc", label: "預測完成日期", required: true },
    ],
  },
]
