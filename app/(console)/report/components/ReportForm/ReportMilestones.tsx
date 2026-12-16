import FormFields from "@app/components/FormFields/FormFields"
import SelectField from "@app/components/SelectField/SelectField"
import Checkbox from "@mui/material/Checkbox"
import FormControlLabel from "@mui/material/FormControlLabel"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import { Controller, type Control } from "react-hook-form"
import { reportGates } from "../../report-data"
import type { ReportFormValues } from "../../report-form.types"
import { gateConfigs } from "./report-common-config"
import TextBadge from "@app/components/TextBadge/TextBadge"

const firstPassOptions = [
  { value: "", label: "尚未確認" },
  { value: "yes", label: "是" },
  { value: "no", label: "否" },
]

export default function ReportMilestones({ control }: { control: Control<ReportFormValues> }) {
  return (
    <Stack gap={2}>
      {reportGates.map((gate, index) => {
        const configs = gateConfigs(index)
        return (
          <Stack
            key={gate.gate_code}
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
                  label={gate.gate_name}
                  color="primary"
                />{" "}
                · {gate.weight_percent}%
              </Typography>
              <Controller
                name={`gates.${index}.is_done`}
                control={control}
                render={({ field: { value, ref, ...field } }) => (
                  <FormControlLabel
                    sx={{ ml: "auto", mr: 0, flexShrink: 0 }}
                    label="填報已驗收"
                    control={
                      <Checkbox
                        {...field}
                        checked={!!value}
                        inputRef={ref}
                      />
                    }
                  />
                )}
              />
            </Stack>
            <FormFields
              control={control}
              configs={configs.slice(0, 1)}
            />
            <Stack
              gap={2}
              flexWrap="wrap"
              direction="row"
            >
              <Stack flex={1}>
                <FormFields
                  control={control}
                  configs={configs.slice(1, 2)}
                />
              </Stack>
              <Stack flex={1}>
                <Controller
                  name={`gates.${index}.first_pass`}
                  control={control}
                  render={({ field: { value, ref, onChange, ...field }, fieldState }) => (
                    <SelectField
                      {...field}
                      label="首次驗收即通過"
                      value={value == null ? "" : value ? "yes" : "no"}
                      error={!!fieldState.error}
                      options={firstPassOptions}
                      helperText={fieldState.error?.message}
                      inputRef={ref}
                      onChange={(event) => onChange(event.target.value === "" ? null : event.target.value === "yes")}
                    />
                  )}
                />
              </Stack>
            </Stack>
            <FormFields
              control={control}
              configs={configs.slice(2)}
            />
          </Stack>
        )
      })}
    </Stack>
  )
}
