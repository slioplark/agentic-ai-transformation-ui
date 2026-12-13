import MuiCheckbox, { type CheckboxProps as MuiCheckboxProps } from "@mui/material/Checkbox"
import FormControl from "@mui/material/FormControl"
import FormControlLabel from "@mui/material/FormControlLabel"
import FormHelperText from "@mui/material/FormHelperText"
import type { ReactNode } from "react"

export type CheckboxProps = Pick<MuiCheckboxProps, "name" | "disabled" | "onBlur" | "inputRef"> & {
  label?: ReactNode
  value?: unknown
  error?: boolean
  helperText?: ReactNode
  onChange?: (checked: boolean) => void
}

export default function Checkbox({ label, value, error, helperText, onChange, ...props }: CheckboxProps) {
  return (
    <FormControl error={error}>
      <FormControlLabel
        label={label}
        control={
          <MuiCheckbox
            {...props}
            checked={!!value}
            onChange={(_, checked) => onChange?.(checked)}
          />
        }
      />
      {helperText ? <FormHelperText>{helperText}</FormHelperText> : null}
    </FormControl>
  )
}
