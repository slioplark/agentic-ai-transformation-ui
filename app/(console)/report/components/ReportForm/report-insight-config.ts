import type { FormRowConfig } from "@app/components/FormFields/FormFields"
import type { ReportFormValues } from "../../report-form.types"

const levelOptions = ["高", "中", "低"].map((value) => ({ value, label: value }))

export function getInsightConfigs(taskCount: number): FormRowConfig<ReportFormValues>[] {
  return [
    ...Array.from({ length: taskCount }, (_, index): FormRowConfig<ReportFormValues> => ({
      fields: [
        {
          type: "text",
          name: `topTasks.${index}.title`,
          label: "Top task",
          rules: { validate: (value) => (typeof value === "string" && !!value.trim()) || "Required" },
          required: true,
        },
        { type: "select", name: `topTasks.${index}.level`, label: "滿足度", options: levelOptions },
      ],
    })),
    {
      fields: [
        {
          type: "number",
          name: "migrate",
          label: "待遷移至 Hub 的 R4 方案數",
          rules: {
            min: { value: 0, message: "請輸入非負整數" },
            max: { value: 1000000, message: "最多可輸入 1,000,000" },
            validate: (value) => (typeof value === "number" && Number.isInteger(value)) || "請輸入非負整數",
          },
          required: true,
        },
      ],
    },
  ]
}
