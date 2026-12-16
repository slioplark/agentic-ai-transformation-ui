import type { FormRowConfig } from "@app/components/FormFields/FormFields"
import dayjs from "dayjs"
import type { ReportFormValues } from "../../report-form.types"

const requiredText = {
  validate: (value: unknown) => (typeof value === "string" && value.trim().length > 0) || "Required",
}

export const contentConfigs: FormRowConfig<ReportFormValues>[] = [
  {
    fields: [
      {
        type: "text",
        name: "owner",
        label: "負責人／責任角色",
        rules: requiredText,
        required: true,
      },
      {
        type: "text",
        name: "sponsor",
        label: "Sponsor",
      },
    ],
  },
  {
    fields: [
      {
        type: "text",
        name: "description",
        label: "項目內容、範圍與預期交付",
        rules: requiredText,
        minRows: 3,
        required: true,
        multiline: true,
      },
    ],
  },
  {
    fields: [
      {
        type: "text",
        name: "summary",
        label: "本次現況摘要",
        rules: requiredText,
        minRows: 3,
        required: true,
        multiline: true,
      },
    ],
  },
  {
    fields: [
      {
        type: "text",
        name: "next_action",
        label: "下一步與具體承諾",
        minRows: 3,
        multiline: true,
      },
    ],
  },
]

export const riskConfigs: FormRowConfig<ReportFormValues>[] = [
  {
    fields: [
      {
        type: "select",
        name: "risk_level",
        label: "人工風險評估",
        options: [
          { value: "", label: "尚未評估" },
          { value: 0, label: "無額外風險" },
          { value: 1, label: "黃燈：有風險" },
          { value: 2, label: "紅燈：重大風險／阻塞" },
        ],
        helperText: "日期逾期會另行計算；選擇無風險不會消除交付延誤。",
      },
      {
        type: "date",
        name: "risk_resolution_date",
        label: "預計解除日",
      },
    ],
  },
  {
    fields: [
      {
        type: "text",
        name: "risk_block_reason",
        label: "風險／阻塞原因",
        rules: {
          validate: (value, values) =>
            values.risk_level == null ||
            values.risk_level === 0 ||
            (typeof value === "string" && value.trim().length > 0) ||
            "黃燈／紅燈時必填",
        },
        minRows: 3,
        multiline: true,
        helperText: "黃燈／紅燈時必填。",
      },
    ],
  },
  {
    fields: [
      {
        type: "text",
        name: "decision_request",
        label: "需要主管決定什麼",
        minRows: 3,
        multiline: true,
        helperText: "有待決策事項時，請一併填寫決策人與期限。",
      },
    ],
  },
  {
    fields: [
      {
        type: "text",
        name: "decision_maker",
        label: "決策人／責任主管",
        rules: {
          validate: (value, values) =>
            !values.decision_request?.trim() || (typeof value === "string" && !!value.trim()) || "請填寫決策人",
        },
      },
      {
        type: "date",
        name: "decision_due_date",
        label: "決策期限",
        rules: { validate: (value, values) => !values.decision_request?.trim() || !!value || "請填寫決策期限" },
      },
    ],
  },
]

export function taskConfigs(index: number): FormRowConfig<ReportFormValues>[] {
  return [
    {
      fields: [
        {
          type: "text",
          name: `tasks.${index}.title`,
          label: "待辦內容",
          rules: requiredText,
          required: true,
        },
      ],
    },
    {
      fields: [
        {
          type: "text",
          name: `tasks.${index}.assignee`,
          label: "執行人",
        },
        {
          type: "date",
          name: `tasks.${index}.due_date`,
          label: "完成期限",
        },
        {
          type: "select",
          name: `tasks.${index}.status`,
          label: "狀態",
          options: [
            { value: "", label: "尚未設定" },
            { value: "todo", label: "未開始" },
            { value: "doing", label: "進行中" },
            { value: "blocked", label: "阻塞" },
            { value: "done", label: "完成" },
            { value: "cancelled", label: "取消" },
          ],
        },
      ],
    },
    {
      fields: [
        {
          type: "text",
          name: `tasks.${index}.note`,
          label: "現況／驗收說明",
          minRows: 2,
          multiline: true,
        },
      ],
    },
  ]
}

export function gateConfigs(index: number): FormRowConfig<ReportFormValues>[] {
  return [
    {
      fields: [
        {
          type: "date",
          name: `gates.${index}.baseline_date`,
          label: "原訂日期",
        },
        {
          type: "date",
          name: `gates.${index}.forecast_date`,
          label: "最新預測日期",
        },
      ],
    },
    {
      fields: [
        {
          type: "date",
          name: `gates.${index}.accepted_date`,
          label: "實際驗收日期",
          rules: {
            validate: (value, values) => {
              if (!values.gates[index]?.is_done) return true
              if (values.gates.slice(0, index).some((gate) => !gate.is_done)) return "請依序完成 D-gate 驗收"
              if (value == null || value === "") return true
              return (typeof value === "string" && value <= dayjs().format("YYYY-MM-DD")) || "實際驗收日期不可晚於今天"
            },
          },
        },
      ],
    },
    {
      fields: [
        {
          type: "text",
          name: `gates.${index}.evidence`,
          label: "驗收文件／證據說明",
          minRows: 2,
          multiline: true,
        },
      ],
    },
  ]
}

export const kpiConfigs: FormRowConfig<ReportFormValues>[] = [
  {
    fields: [
      {
        type: "text",
        name: "kpi_name",
        label: "KPI 名稱",
        rules: requiredText,
        required: true,
      },

      {
        type: "text",
        name: "kpi_unit",
        label: "單位",
        rules: requiredText,
        required: true,
      },
    ],
  },
  {
    fields: [
      {
        type: "number",
        name: "kpi_baseline",
        label: "基準",
        required: true,
      },
      {
        type: "number",
        name: "kpi_target",
        label: "目標",
        rules: { validate: (value, values) => value !== values.kpi_baseline || "目標不可等於基準" },
        required: true,
      },
      {
        type: "number",
        name: "kpi_actual",
        label: "本次實績",
        rules: { validate: (value, values) => !values.kpi_measured || typeof value === "number" || "已量測時必填" },
      },
    ],
  },
  {
    fields: [
      {
        type: "checkbox",
        name: "kpi_measured",
        label: "本次已量測，並附證據",
      },
    ],
  },
  {
    fields: [
      {
        type: "text",
        name: "kpi_evidence",
        label: "量測期間、來源與證據",
        rules: {
          validate: (value, values) =>
            !values.kpi_measured || (typeof value === "string" && !!value.trim()) || "已量測時必填",
        },
        minRows: 3,
        multiline: true,
      },
    ],
  },
]
