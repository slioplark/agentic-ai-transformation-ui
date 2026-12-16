import FormFields, { type FormRowConfig } from "@app/components/FormFields/FormFields"
import { getErrorMessage } from "@lib/api/client"
import type { ForestNode, ForestNodeCreate, ForestNodeUpdate } from "@lib/api/forest-nodes"
import { useSaveForestNode } from "@lib/hooks/use-forest-nodes"
import Alert from "@mui/material/Alert"
import Button from "@mui/material/Button"
import Dialog from "@mui/material/Dialog"
import DialogContent from "@mui/material/DialogContent"
import DialogTitle from "@mui/material/DialogTitle"
import Stack from "@mui/material/Stack"
import { useState } from "react"
import { useForm, useWatch } from "react-hook-form"

export type ForestNodeForm =
  { mode: "create"; parent: ForestNode; nodeType: string; sortOrder: number } | { mode: "edit"; node: ForestNode }

type ForestNodeFormDialogProps = {
  form: ForestNodeForm
  onClose: () => void
  onSaved: () => void
}

type ForestNodeFormValues = {
  name: string | null
  dept: string | null
  sortOrder: number | null
  digitalRank: string | null
  interviewStatus: string | null
}

const interviewOptions = [
  { value: "pending", label: "待訪談" },
  { value: "ongoing", label: "訪談中" },
  { value: "completed", label: "已訪談" },
]
const rankOptions = ["R1", "R2", "R3", "R4", "R5"]

export default function ForestNodeFormDialog({ form, onClose, onSaved }: ForestNodeFormDialogProps) {
  const node = form.mode === "edit" ? form.node : null
  const nodeType = form.mode === "edit" ? form.node.node_type : form.nodeType
  const { control, handleSubmit } = useForm<ForestNodeFormValues>({
    defaultValues: {
      name: node?.name ?? null,
      dept: node?.dept ?? null,
      sortOrder: node?.sort_order ?? (form.mode === "create" ? form.sortOrder : 1),
      digitalRank: node?.digital_rank ?? null,
      interviewStatus: node?.interview_status ?? null,
    },
  })
  const [interviewStatus, digitalRank] = useWatch({ control, name: ["interviewStatus", "digitalRank"] })
  const [error, setError] = useState<string | null>(null)
  const { trigger, isMutating } = useSaveForestNode()

  const configs: FormRowConfig<ForestNodeFormValues>[] = [
    {
      fields: [
        {
          type: "text",
          name: "name",
          label: "名稱",
          required: true,
          rules: { validate: (value) => (typeof value === "string" && value.trim().length > 0) || "請輸入名稱。" },
          slotProps: { htmlInput: { maxLength: 200 } },
        },
      ],
    },
  ]

  if (nodeType === "GROVE") {
    configs.push({
      fields: [
        {
          type: "text",
          name: "dept",
          label: "部門",
          required: true,
          rules: { validate: (value) => (typeof value === "string" && value.trim().length > 0) || "請輸入部門。" },
          slotProps: { htmlInput: { maxLength: 100 } },
        },
      ],
    })
  }

  if (nodeType === "BRANCH") {
    configs.push(
      {
        fields: [
          {
            type: "select",
            name: "interviewStatus",
            label: "訪談狀態",
            required: true,
            options: [
              { value: "", label: "請選擇" },
              ...(interviewStatus && !interviewOptions.some((option) => option.value === interviewStatus)
                ? [{ value: interviewStatus, label: interviewStatus }]
                : []),
              ...interviewOptions,
            ],
          },
        ],
      },
      {
        fields: [
          {
            type: "select",
            name: "digitalRank",
            label: "Digital Rank",
            required: true,
            options: [
              { value: "", label: "請選擇" },
              ...(digitalRank && !rankOptions.includes(digitalRank)
                ? [{ value: digitalRank, label: digitalRank }]
                : []),
              ...rankOptions.map((rank) => ({ value: rank, label: rank })),
            ],
          },
        ],
      },
    )
  }

  configs.push({
    fields: [
      {
        type: "number",
        name: "sortOrder",
        label: "排序",
        required: true,
        slotProps: { htmlInput: { min: 1, step: 1 } },
      },
    ],
  })

  const handleSave = async ({ name, dept, sortOrder, digitalRank, interviewStatus }: ForestNodeFormValues) => {
    const order = Number(sortOrder)
    if (!Number.isSafeInteger(order) || order < 1) {
      setError("排序必須是大於 0 的整數。")
      return
    }
    const normalizedName = name?.trim() || null
    if (!normalizedName) {
      setError("請輸入名稱。")
      return
    }

    const values: ForestNodeUpdate = {
      name: normalizedName,
      sort_order: order,
      ...(nodeType === "GROVE" ? { dept: dept?.trim() || null } : {}),
      ...(nodeType === "BRANCH"
        ? { interview_status: interviewStatus || null, digital_rank: digitalRank || null }
        : {}),
    }

    setError(null)
    try {
      if (form.mode === "create") {
        const payload: ForestNodeCreate = {
          name: normalizedName,
          dept: nodeType === "GROVE" ? dept?.trim() || null : null,
          node_type: form.nodeType,
          parent_id: form.parent.node_id,
          sort_order: order,
          digital_rank: nodeType === "BRANCH" ? digitalRank || null : null,
          interview_status: nodeType === "BRANCH" ? interviewStatus || null : null,
        }
        await trigger({ mode: "create", payload })
      } else {
        await trigger({ mode: "edit", nodeId: form.node.node_id, payload: values })
      }
      onSaved()
    } catch (saveError) {
      setError(getErrorMessage(saveError))
    }
  }

  return (
    <Dialog
      open
      onClose={() => !isMutating && onClose()}
    >
      <DialogTitle>
        {form.mode === "create" ? `新增「${form.parent.name || "未命名"}」下層節點` : form.node.name || "未命名"}
      </DialogTitle>
      <DialogContent>
        <Stack
          gap={2}
          component="form"
        >
          {error ? <Alert severity="error">{error}</Alert> : null}
          <FormFields
            control={control}
            configs={configs}
          />
          <Stack
            gap={1}
            direction="row"
            justifyContent="flex-end"
          >
            <Button
              disabled={isMutating}
              onClick={onClose}
            >
              取消
            </Button>
            <Button
              type="submit"
              variant="contained"
              loading={isMutating}
              onClick={handleSubmit(handleSave)}
            >
              儲存
            </Button>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  )
}
