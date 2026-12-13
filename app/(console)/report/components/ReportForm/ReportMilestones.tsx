import FormFields from "@app/components/FormFields/FormFields"
import TextBadge from "@app/components/TextBadge/TextBadge"
import Checkbox from "@mui/material/Checkbox"
import FormControlLabel from "@mui/material/FormControlLabel"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import { Controller, type Control } from "react-hook-form"
import type { ReportFormValues, ReportProject } from "../../report-form.types"
import { gateConfigs } from "./report-common-config"

type ReportMilestonesProps = {
  control: Control<ReportFormValues>
  milestones: ReportProject["milestones"]
}

export default function ReportMilestones({ control, milestones }: ReportMilestonesProps) {
  return (
    <Stack gap={2}>
      {milestones.map((gate, index) => {
        const [code, ...title] = gate.name.split(" · ")

        return (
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
                <TextBadge
                  sx={{ mr: 1 }}
                  size="large"
                  label={code}
                  color="primary"
                />
                {title.join(" · ")} · {gate.weight}%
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
        )
      })}
    </Stack>
  )
}
