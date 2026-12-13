import type { FormRowConfig } from "@app/components/FormFields/FormFields"
import dayjs from "dayjs"
import type { ReportFormValues } from "../../report-form.types"

const requiredText = {
  validate: (value: unknown) => (typeof value === "string" && value.trim().length > 0) || "Required",
}

export const contentConfigs: FormRowConfig<ReportFormValues>[] = [
  {
    fields: [
      { type: "text", name: "owner", label: "負責人／責任角色", rules: requiredText, required: true },
      { type: "text", name: "sponsor", label: "Sponsor" },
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
  { fields: [{ type: "text", name: "nextAction", label: "下一步與具體承諾", minRows: 3, multiline: true }] },
]

export const riskConfigs: FormRowConfig<ReportFormValues>[] = [
  {
    fields: [
      {
        type: "select",
        name: "risk",
        label: "人工風險評估",
        options: [
          { value: "0", label: "無額外風險" },
          { value: "1", label: "黃燈：有風險" },
          { value: "2", label: "紅燈：重大風險／阻塞" },
        ],
        helperText: "日期逾期會另行計算；選擇無風險不會消除交付延誤。",
      },
      { type: "date", name: "unblockBy", label: "預計解除日" },
    ],
  },
  {
    fields: [
      {
        type: "text",
        name: "blocker",
        label: "風險／阻塞原因",
        rules: {
          validate: (value, values) =>
            values.risk === "0" || (typeof value === "string" && value.trim().length > 0) || "黃燈／紅燈時必填",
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
        name: "decisionRequest",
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
        name: "decisionMaker",
        label: "決策人／責任主管",
        rules: {
          validate: (value, values) =>
            !values.decisionRequest.trim() || (typeof value === "string" && !!value.trim()) || "請填寫決策人",
        },
      },
      {
        type: "date",
        name: "decisionDue",
        label: "決策期限",
        rules: { validate: (value, values) => !values.decisionRequest.trim() || !!value || "請填寫決策期限" },
      },
    ],
  },
]

export function taskConfigs(index: number): FormRowConfig<ReportFormValues>[] {
  return [
    {
      fields: [{ type: "text", name: `tasks.${index}.title`, label: "待辦內容", rules: requiredText, required: true }],
    },
    {
      fields: [
        { type: "text", name: `tasks.${index}.assignee`, label: "執行人" },
        { type: "date", name: `tasks.${index}.due`, label: "完成期限" },
        {
          type: "select",
          name: `tasks.${index}.status`,
          label: "狀態",
          options: [
            { value: "todo", label: "未開始" },
            { value: "doing", label: "進行中" },
            { value: "blocked", label: "阻塞" },
            { value: "done", label: "完成" },
            { value: "cancelled", label: "取消" },
          ],
        },
      ],
    },
    { fields: [{ type: "text", name: `tasks.${index}.note`, label: "現況／驗收說明", minRows: 2, multiline: true }] },
  ]
}

export function gateConfigs(index: number): FormRowConfig<ReportFormValues>[] {
  return [
    {
      fields: [
        { type: "date", name: `milestones.${index}.baseline`, label: "原訂日期", required: true },
        { type: "date", name: `milestones.${index}.forecast`, label: "最新預測日期", required: true },
      ],
    },
    {
      fields: [
        {
          type: "date",
          name: `milestones.${index}.accepted`,
          label: "實際驗收日期",
          rules: {
            validate: (value, values) => {
              if (!values.milestones[index]?.done) return true
              if (values.milestones.slice(0, index).some((gate) => !gate.done)) return "請依序完成 D-gate 驗收"
              if (typeof value !== "string" || !value) return "已驗收時必填"
              return value <= dayjs().format("YYYY-MM-DD") || "實際驗收日期不可晚於今天"
            },
          },
        },
        {
          type: "select",
          name: `milestones.${index}.firstPass`,
          label: "首次驗收即通過",
          rules: { validate: (value, values) => !values.milestones[index]?.done || !!value || "已驗收時必填" },
          options: [
            { value: "", label: "尚未確認" },
            { value: "yes", label: "是" },
            { value: "no", label: "否" },
          ],
        },
      ],
    },
    {
      fields: [
        {
          type: "text",
          name: `milestones.${index}.evidence`,
          label: "驗收文件／證據說明",
          rules: {
            validate: (value, values) =>
              !values.milestones[index]?.done || (typeof value === "string" && !!value.trim()) || "已驗收時必填",
          },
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
      { type: "text", name: "kpiName", label: "KPI 名稱", rules: requiredText, required: true },
      { type: "text", name: "kpiUnit", label: "單位", rules: requiredText, required: true },
    ],
  },
  {
    fields: [
      { type: "number", name: "kpiBaseline", label: "基準", required: true },
      {
        type: "number",
        name: "kpiTarget",
        label: "目標",
        rules: { validate: (value, values) => value !== values.kpiBaseline || "目標不可等於基準" },
        required: true,
      },
      {
        type: "number",
        name: "kpiActual",
        label: "本次實績（可留空）",
        rules: { validate: (value, values) => !values.kpiMeasured || typeof value === "number" || "已量測時必填" },
      },
    ],
  },
  { fields: [{ type: "checkbox", name: "kpiMeasured", label: "本次已量測，並附證據" }] },
  {
    fields: [
      {
        type: "text",
        name: "kpiEvidence",
        label: "量測期間、來源與證據",
        rules: {
          validate: (value, values) =>
            !values.kpiMeasured || (typeof value === "string" && !!value.trim()) || "已量測時必填",
        },
        minRows: 3,
        multiline: true,
      },
    ],
  },
]
