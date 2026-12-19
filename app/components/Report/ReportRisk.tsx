"use client"

import FormFields, { type FormRowConfig } from "@app/components/FormFields/FormFields"
import PaperCard from "@app/components/PaperCard/PaperCard"
import StatusChip from "@app/components/StatusChip/StatusChip"
import { useAuth } from "@lib/hooks/use-auth"
import { useSaveReport } from "@lib/hooks/use-reports"
import EditIcon from "@mui/icons-material/Edit"
import Button from "@mui/material/Button"
import Dialog from "@mui/material/Dialog"
import DialogContent from "@mui/material/DialogContent"
import DialogTitle from "@mui/material/DialogTitle"
import IconButton from "@mui/material/IconButton"
import Skeleton from "@mui/material/Skeleton"
import Stack from "@mui/material/Stack"
import Tooltip from "@mui/material/Tooltip"
import Typography from "@mui/material/Typography"
import { useState } from "react"
import { useForm } from "react-hook-form"
import styles from "./Report.module.css"
import type { ReportEditDialogProps, ReportProps } from "./Report.types"

type RiskValues = {
  summary: string | null
  risk_level: number | null
  next_action: string | null
  decision_maker: string | null
  decision_request: string | null
  decision_due_date: string | null
  risk_block_reason: string | null
  risk_resolution_date: string | null
}

const configs: FormRowConfig<RiskValues>[] = [
  {
    fields: [
      {
        type: "text",
        name: "summary",
        label: "現況摘要",
        minRows: 3,
        required: true,
        multiline: true,
      },
      {
        type: "text",
        name: "next_action",
        label: "後續行動",
        minRows: 3,
        multiline: true,
      },
    ],
  },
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
        label: "解除日期",
      },
    ],
  },
  {
    fields: [
      {
        type: "text",
        name: "risk_block_reason",
        label: "風險阻塞",
        rules: {
          validate: (value, values) =>
            values.risk_level == null ||
            values.risk_level === 0 ||
            (typeof value === "string" && value.length > 0) ||
            "黃燈／紅燈時必填",
        },
        minRows: 3,
        multiline: true,
        helperText: "黃燈／紅燈時必填。",
      },
      {
        type: "text",
        name: "decision_request",
        label: "決策事項",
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
          validate: (value, values) => !values.decision_request || (typeof value === "string" && !!value) || "Required",
        },
      },
      {
        type: "date",
        name: "decision_due_date",
        label: "決策期限",
        rules: { validate: (value, values) => !values.decision_request || !!value || "Required" },
      },
    ],
  },
]

function ReportRiskEditDialog({ report, projectId, onClose }: ReportEditDialogProps) {
  const { user } = useAuth()
  const { trigger, isMutating } = useSaveReport(projectId)
  const {
    control,
    formState: { isDirty },
    handleSubmit,
  } = useForm<RiskValues>({
    defaultValues: {
      summary: report?.summary ?? null,
      risk_level: report?.risk_level ?? null,
      next_action: report?.next_action ?? null,
      decision_maker: report?.decision_maker ?? null,
      decision_request: report?.decision_request ?? null,
      decision_due_date: report?.decision_due_date ?? null,
      risk_block_reason: report?.risk_block_reason ?? null,
      risk_resolution_date: report?.risk_resolution_date ?? null,
    },
  })

  async function handleSave(values: RiskValues) {
    if (isMutating) return
    if (!isDirty) {
      onClose()
      return
    }

    const saved = await trigger({ ...values, created_by: user?.user_id }, { throwOnError: false })
    if (saved) onClose()
  }

  return (
    <Dialog
      open
      maxWidth="md"
      onClose={() => !isMutating && onClose()}
    >
      <DialogTitle>編輯最新填報</DialogTitle>
      <DialogContent>
        <Stack
          gap={2}
          component="form"
        >
          <FormFields
            control={control}
            configs={configs}
          />
          <Stack
            gap={1}
            direction="row"
            justifyContent="flex-end"
          >
            <Button onClick={onClose}>取消</Button>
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

export default function ReportRisk({ projectId, reportResult }: ReportProps) {
  const [editing, setEditing] = useState(false)
  const { hasRole } = useAuth()
  const { data: report, isLoading } = reportResult
  const canEdit = hasRole("editor") && !isLoading

  return (
    <>
      <PaperCard className={styles.card}>
        {canEdit && (
          <Tooltip title="編輯最新填報">
            <IconButton
              size="small"
              color="warning"
              className={styles.editButton}
              onClick={() => setEditing(true)}
            >
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
        <Stack
          sx={{ pr: canEdit ? 4 : 0 }}
          gap={0.5}
          flexWrap="wrap"
          direction="row"
          alignItems="center"
        >
          <Typography variant="h4">負責人最新填報</Typography>
          <StatusChip
            color={report ? "success" : "warning"}
            label={report ? "已填報" : "尚未人工填報"}
          />
        </Stack>
        <Stack gap={0.5}>
          {isLoading ? (
            <Skeleton width="100%" />
          ) : (
            <Typography variant="body2">現況摘要：{report?.summary || "—"}</Typography>
          )}
          {isLoading ? (
            <Skeleton width="100%" />
          ) : (
            <Typography variant="body2">後續行動：{report?.next_action || "—"}</Typography>
          )}
          {isLoading ? (
            <Skeleton width="100%" />
          ) : (
            <Typography variant="body2">風險阻塞：{report?.risk_block_reason || "—"}</Typography>
          )}
          {isLoading ? (
            <Skeleton width="100%" />
          ) : (
            <Typography variant="body2">解除日期：{report?.risk_resolution_date || "—"}</Typography>
          )}
          {isLoading ? (
            <Skeleton width="100%" />
          ) : (
            <Typography variant="body2">
              決策事項：{report?.decision_request || "—"} / {report?.decision_due_date || "—"}
            </Typography>
          )}
        </Stack>
      </PaperCard>
      {editing && (
        <ReportRiskEditDialog
          report={report ?? null}
          projectId={projectId}
          onClose={() => setEditing(false)}
        />
      )}
    </>
  )
}
