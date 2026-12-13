import FormFields from "@app/components/FormFields/FormFields"
import Checkbox from "@mui/material/Checkbox"
import FormControlLabel from "@mui/material/FormControlLabel"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import { Controller, type Control } from "react-hook-form"
import { gateConfigs } from "./report-common-config"
import type { ReportFormValues, ReportProject } from "../../report-form.types"

type ReportMilestonesProps = {
  control: Control<ReportFormValues>
  milestones: ReportProject["milestones"]
}

export default function ReportMilestones({ control, milestones }: ReportMilestonesProps) {
  return (
    <Stack gap={2}>
      {milestones.map((gate, index) => (
        <Stack
          key={gate.name}
          gap={2}
        >
          <Stack
            gap={1}
            flexWrap="wrap"
            direction="row"
            alignItems="center"
            justifyContent="space-between"
          >
            <Typography variant="h6">
              {gate.name} · {gate.weight}%
            </Typography>
            <Controller
              name={`milestones.${index}.done`}
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  sx={{ ml: "auto", mr: 0, flexShrink: 0 }}
                  label="填報已驗收"
                  control={
                    <Checkbox
                      name={field.name}
                      checked={!!field.value}
                      disabled={field.disabled}
                      onBlur={field.onBlur}
                      inputRef={field.ref}
                      onChange={(_, checked) => field.onChange(checked)}
                    />
                  }
                />
              )}
            />
          </Stack>
          <FormFields
            control={control}
            configs={gateConfigs(index)}
          />
        </Stack>
      ))}
    </Stack>
  )
}
