import FormFields from "@app/components/FormFields/FormFields"
import PaperCard from "@app/components/PaperCard/PaperCard"
import TextBadge from "@app/components/TextBadge/TextBadge"
import CloseIcon from "@mui/icons-material/Close"
import Button from "@mui/material/Button"
import IconButton from "@mui/material/IconButton"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import { useFieldArray, type Control } from "react-hook-form"
import type { ReportFormValues } from "../../report-form.types"
import { taskConfigs } from "./report-common-config"

export default function ReportTasks({
  control,
  isLoading,
}: {
  control: Control<ReportFormValues>
  isLoading: boolean
}) {
  const { fields, append, remove } = useFieldArray({ name: "tasks", control })

  return (
    <PaperCard>
      <Stack
        gap={1}
        flexWrap="wrap"
        direction="row"
        alignItems="center"
        justifyContent="space-between"
      >
        <Typography variant="h5">03 · 待辦事項</Typography>
        <Button
          type="button"
          disabled={isLoading}
          onClick={() => append({ note: null, title: null, status: null, due_date: null, assignee: null })}
        >
          ＋ 新增待辦
        </Button>
      </Stack>
      <Typography
        color="text.secondary"
        variant="body2"
      >
        待辦可獨立追蹤，但完成待辦不會自動增加 D-gate 進度。
      </Typography>
      {!isLoading && fields.length === 0 ? (
        <Typography
          color="text.secondary"
          variant="body2"
        >
          尚未新增待辦。
        </Typography>
      ) : null}
      {fields.map((task, index) => (
        <Stack
          key={task.id}
          gap={2}
        >
          <Stack
            gap={1}
            direction="row"
            alignItems="center"
            justifyContent="space-between"
          >
            <Typography
              lineHeight="34px"
              variant="h6"
            >
              <TextBadge
                label={`待辦 ${index + 1}`}
                color="primary"
              />
            </Typography>
            <IconButton
              size="small"
              title={`移除待辦 ${index + 1}`}
              color="error"
              disabled={isLoading}
              onClick={() => remove(index)}
            >
              <CloseIcon />
            </IconButton>
          </Stack>
          <FormFields
            control={control}
            configs={taskConfigs(index)}
          />
        </Stack>
      ))}
    </PaperCard>
  )
}
