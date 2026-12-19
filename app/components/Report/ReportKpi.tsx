"use client"

import FormFields, { type FormRowConfig } from "@app/components/FormFields/FormFields"
import PaperCard from "@app/components/PaperCard/PaperCard"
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

type KpiValues = {
  kpi_name: string | null
  kpi_unit: string | null
  kpi_actual: number | null
  kpi_target: number | null
  kpi_baseline: number | null
  kpi_evidence: string | null
  kpi_measured: boolean | null
}

const configs: FormRowConfig<KpiValues>[] = [
  {
    fields: [
      {
        type: "text",
        name: "kpi_name",
        label: "KPI 名稱",
        required: true,
      },
      {
        type: "text",
        name: "kpi_unit",
        label: "單位",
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
        rules: { validate: (value, values) => !values.kpi_measured || !!value || "已量測時必填" },
        minRows: 3,
        multiline: true,
      },
    ],
  },
]

function ReportKpiEditDialog({ report, projectId, onClose }: ReportEditDialogProps) {
  const { user } = useAuth()
  const { trigger, isMutating } = useSaveReport(projectId)
  const {
    control,
    formState: { isDirty },
    handleSubmit,
  } = useForm<KpiValues>({
    defaultValues: {
      kpi_name: report?.kpi_name ?? null,
      kpi_unit: report?.kpi_unit ?? null,
      kpi_actual: report?.kpi_actual ?? null,
      kpi_target: report?.kpi_target ?? null,
      kpi_baseline: report?.kpi_baseline ?? null,
      kpi_evidence: report?.kpi_evidence ?? null,
      kpi_measured: report?.kpi_measured ?? null,
    },
  })

  async function handleSave(values: KpiValues) {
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
      onClose={() => !isMutating && onClose()}
    >
      <DialogTitle>編輯專案 KPI</DialogTitle>
      <DialogContent>
        <Stack
          gap={2}
          component="form"
        >
          <Typography variant="body2">
            勾選「本次已量測」時，請填寫本次實績及量測證據；未勾選表示本次尚未量測。
          </Typography>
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

export default function ReportKpi({ projectId, reportResult }: ReportProps) {
  const [editing, setEditing] = useState(false)
  const { hasRole } = useAuth()
  const { data: report, isLoading } = reportResult
  const canEdit = hasRole("editor") && !isLoading
  const attainment =
    report?.kpi_actual == null ||
    report.kpi_baseline == null ||
    report.kpi_target == null ||
    report.kpi_target === report.kpi_baseline
      ? null
      : Math.round(
          Math.max(
            0,
            Math.min(1, (report.kpi_actual - report.kpi_baseline) / (report.kpi_target - report.kpi_baseline)),
          ) * 100,
        )

  return (
    <>
      <PaperCard className={styles.card}>
        {canEdit && (
          <Tooltip title="編輯專案 KPI">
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
        <Typography
          color="text.secondary"
          variant="caption"
        >
          專案 KPI{report?.kpi_name && ` · ${report.kpi_name}`}
        </Typography>
        {isLoading ? (
          <Skeleton width="100%" />
        ) : (
          <Typography variant="h6">
            {report?.kpi_actual ?? 0} {report?.kpi_unit}
          </Typography>
        )}
        {isLoading ? (
          <Skeleton width="100%" />
        ) : (
          <Typography
            color="text.secondary"
            variant="caption"
          >
            基準 {report?.kpi_baseline ?? 0} → 目標 {report?.kpi_target ?? 0} {report?.kpi_unit}{" "}
            {attainment === null ? "" : ` · 達成 ${attainment}%`}
          </Typography>
        )}
      </PaperCard>
      {editing && (
        <ReportKpiEditDialog
          report={report ?? null}
          projectId={projectId}
          onClose={() => setEditing(false)}
        />
      )}
    </>
  )
}
