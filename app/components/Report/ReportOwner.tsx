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

type OwnerValues = {
  owner: string | null
  sponsor: string | null
}

const configs: FormRowConfig<OwnerValues>[] = [
  {
    fields: [
      {
        type: "text",
        name: "owner",
        label: "負責人／責任角色",
        required: true,
      },
    ],
  },
  {
    fields: [
      {
        type: "text",
        name: "sponsor",
        label: "Sponsor",
      },
    ],
  },
]

function ReportOwnerEditDialog({ report, projectId, onClose }: ReportEditDialogProps) {
  const { user } = useAuth()
  const { trigger, isMutating } = useSaveReport(projectId)
  const { control, handleSubmit } = useForm<OwnerValues>({
    defaultValues: { owner: report?.owner ?? null, sponsor: report?.sponsor ?? null },
  })

  async function handleSave(values: OwnerValues) {
    if (isMutating) return
    if (values.owner === (report?.owner ?? null) && values.sponsor === (report?.sponsor ?? null)) {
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
      <DialogTitle>編輯負責人</DialogTitle>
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

export default function ReportOwner({ projectId, reportResult }: ReportProps) {
  const [editing, setEditing] = useState(false)
  const { hasRole } = useAuth()
  const { data: report, isLoading } = reportResult
  const canEdit = hasRole("editor") && !isLoading

  return (
    <>
      <PaperCard className={styles.card}>
        {canEdit && (
          <Tooltip title="編輯負責人">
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
          direction="row"
          alignItems="center"
          justifyContent="space-between"
        >
          <Typography
            color="text.secondary"
            variant="caption"
          >
            單一執行 owner
          </Typography>
        </Stack>
        {isLoading ? <Skeleton width="100%" /> : <Typography variant="h6">{report?.owner}</Typography>}
        {isLoading ? (
          <Skeleton width="100%" />
        ) : (
          <Typography
            color="text.secondary"
            variant="caption"
          >
            Sponsor：{report?.sponsor || "—"}
          </Typography>
        )}
      </PaperCard>
      {editing && (
        <ReportOwnerEditDialog
          report={report ?? null}
          projectId={projectId}
          onClose={() => setEditing(false)}
        />
      )}
    </>
  )
}
