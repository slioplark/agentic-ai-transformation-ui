import FormFields, { type FormRowConfig } from "@app/components/FormFields/FormFields"
import StatusChip from "@app/components/StatusChip/StatusChip"
import type { ForestProject } from "@lib/api/forest-projects"
import type { ForestProjectBreadcrumb } from "@lib/types/forest-view"
import CloseIcon from "@mui/icons-material/Close"
import EditIcon from "@mui/icons-material/Edit"
import SaveIcon from "@mui/icons-material/Save"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Dialog from "@mui/material/Dialog"
import DialogContent from "@mui/material/DialogContent"
import DialogTitle from "@mui/material/DialogTitle"
import IconButton from "@mui/material/IconButton"
import Stack from "@mui/material/Stack"
import Tooltip from "@mui/material/Tooltip"
import Typography from "@mui/material/Typography"
import dayjs from "dayjs"
import { useState } from "react"
import { useForm } from "react-hook-form"

type ForestProjectFormDialogProps = {
  project: ForestProject
  breadcrumb: ForestProjectBreadcrumb
  insightLabel: string
  onClose: () => void
}

type ForestProjectFormValues = {
  target_date: string
  execution_lead: string
  project_manager: string
  development_lead: string
  background: string
  objective: string
  scope: string
  note: string
}

function getFormConfigs(disabled: boolean): FormRowConfig<ForestProjectFormValues>[] {
  return [
    {
      fields: [
        { type: "date", name: "target_date", label: "目標完成日", disabled },
        { type: "text", name: "execution_lead", label: "Execution Lead", disabled },
      ],
    },
    {
      fields: [
        { type: "text", name: "project_manager", label: "Project Manager", disabled },
        { type: "text", name: "development_lead", label: "Development Lead", disabled },
      ],
    },
    {
      fields: [
        { type: "text", name: "background", label: "Background", multiline: true, minRows: 6, disabled },
        { type: "text", name: "objective", label: "Objective", multiline: true, minRows: 6, disabled },
        { type: "text", name: "scope", label: "Scope & Goal", multiline: true, minRows: 6, disabled },
      ],
    },
    {
      fields: [{ type: "text", name: "note", label: "Note", multiline: true, minRows: 6, disabled }],
    },
  ]
}

function getOwnerValue(owner: string | null, department: string | null) {
  const normalizedDepartment = department?.trim() || ""
  return [normalizedDepartment, owner?.trim()].filter(Boolean).join(" / ")
}

export default function ForestProjectFormDialog({
  project,
  breadcrumb,
  insightLabel,
  onClose,
}: ForestProjectFormDialogProps) {
  const targetDate = dayjs(project.target_date?.trim() ?? "")
  const { control } = useForm<ForestProjectFormValues>({
    defaultValues: {
      development_lead: getOwnerValue(project.development_lead, project.development_team),
      project_manager: getOwnerValue(project.project_manager, null),
      execution_lead: getOwnerValue(project.execution_lead, project.execution_team),
      target_date: targetDate.isValid() ? targetDate.format("YYYY-MM-DD") : "",
      background: project.background ?? "",
      objective: project.objective ?? "",
      scope: project.scope ?? "",
      note: project.note ?? "",
    },
  })
  const [isEditing, setIsEditing] = useState(false)
  const lastEditedDate = dayjs(project.updated_at)

  return (
    <Dialog
      open
      scroll="paper"
      maxWidth="lg"
      onClose={onClose}
    >
      <DialogTitle component="div">
        <Stack
          gap={2}
          direction="row"
          alignItems="flex-start"
          justifyContent="space-between"
        >
          <Stack
            sx={{ flex: 1, minWidth: 0 }}
            gap={1}
          >
            {insightLabel || breadcrumb.grove || breadcrumb.trunk || breadcrumb.branch ? (
              <Breadcrumbs
                color="success"
                separator="›"
              >
                {insightLabel ? (
                  <Typography
                    variant="h6"
                    component="span"
                  >
                    {insightLabel}
                  </Typography>
                ) : null}
                {breadcrumb.grove ? (
                  <Typography
                    variant="h6"
                    component="span"
                  >
                    {breadcrumb.grove}
                  </Typography>
                ) : null}
                {breadcrumb.trunk ? (
                  <Typography
                    variant="h6"
                    component="span"
                  >
                    {breadcrumb.trunk}
                  </Typography>
                ) : null}
                {breadcrumb.branch ? (
                  <Typography
                    variant="h6"
                    component="span"
                  >
                    {breadcrumb.branch}
                  </Typography>
                ) : null}
              </Breadcrumbs>
            ) : null}
            <Stack
              gap={1}
              flexWrap="wrap"
              direction="row"
              alignItems="center"
            >
              <Typography variant="h4">{project.name.trim() || "—"}</Typography>
              {project.current_digital_rank && (
                <StatusChip
                  label={project.current_digital_rank}
                  color="primary"
                  variant="outlined"
                />
              )}
              {project.digital_stage && (
                <StatusChip
                  label={project.digital_stage}
                  color="primary"
                  variant="outlined"
                />
              )}
            </Stack>
            <Typography
              color="text.secondary"
              variant="caption"
            >
              最後編輯：{project.updated_by?.trim() || "—"} ·{" "}
              {lastEditedDate.isValid() ? lastEditedDate.format("YYYY-MM-DD") : "—"}
            </Typography>
          </Stack>
          <Stack
            gap={0.5}
            direction="row"
          >
            <Tooltip title={isEditing ? "儲存" : "編輯"}>
              <IconButton
                color="warning"
                onClick={() => setIsEditing((current) => !current)}
              >
                {isEditing ? <SaveIcon /> : <EditIcon />}
              </IconButton>
            </Tooltip>
            <Tooltip title="關閉">
              <IconButton onClick={onClose}>
                <CloseIcon />
              </IconButton>
            </Tooltip>
          </Stack>
        </Stack>
      </DialogTitle>
      <DialogContent>
        <FormFields
          control={control}
          configs={getFormConfigs(!isEditing)}
        />
      </DialogContent>
    </Dialog>
  )
}
