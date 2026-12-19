"use client"

import Checkbox from "@app/components/Checkbox/Checkbox"
import DatePicker from "@app/components/DatePicker/DatePicker"
import SelectField, { type SelectFieldOption } from "@app/components/SelectField/SelectField"
import TextField from "@app/components/TextField/TextField"
import { Box } from "@mui/material"
import Stack from "@mui/material/Stack"
import type { TextFieldProps } from "@mui/material/TextField"
import dayjs from "dayjs"
import {
  Controller,
  type Control,
  type FieldPath,
  type FieldPathValue,
  type FieldValues,
  type RegisterOptions,
} from "react-hook-form"

type TextFieldConfig = Pick<TextFieldProps, "slotProps">

export type FieldConfig<T extends FieldValues> = TextFieldConfig & {
  name: FieldPath<T>
  label: string
  required?: boolean
  disabled?: boolean
  helperText?: string
  defaultValue?: FieldPathValue<T, FieldPath<T>>
  rules?: Omit<RegisterOptions<T, FieldPath<T>>, "disabled" | "valueAsDate" | "valueAsNumber" | "setValueAs">
} & (
    | { type: "text"; multiline?: boolean; minRows?: number }
    | { type: "password" | "date" | "number" | "checkbox" }
    | { type: "select"; options: readonly SelectFieldOption[] }
  )

export type FormRowConfig<T extends FieldValues> = {
  fields: readonly [FieldConfig<T>, ...FieldConfig<T>[]]
}

export type FormFieldsProps<T extends FieldValues> = {
  control: Control<T>
  configs: readonly FormRowConfig<T>[]
}

function FormField<T extends FieldValues>({ config, control }: { config: FieldConfig<T>; control: Control<T> }) {
  const clearedValue = config.defaultValue === "" ? "" : null

  return (
    <Controller
      name={config.name}
      rules={{
        ...config.rules,
        required: config.rules?.required ?? (config.required ? "Required" : false),
      }}
      control={control}
      disabled={config.disabled}
      defaultValue={(config.defaultValue === undefined ? null : config.defaultValue) as FieldPathValue<T, FieldPath<T>>}
      render={({ field, fieldState }) => {
        const common = {
          name: field.name,
          label: config.label,
          disabled: field.disabled,
          slotProps: config.slotProps,
        }

        if (config.type === "date") {
          const date = field.value ? dayjs(field.value) : null
          return (
            <DatePicker
              name={field.name}
              label={config.label}
              value={date}
              disabled={field.disabled}
              required={config.required}
              slotProps={{
                textField: {
                  error: !!fieldState.error,
                  helperText: fieldState.error?.message ?? config.helperText,
                  onBlur: field.onBlur,
                  inputRef: field.ref,
                },
              }}
              onChange={(value) => field.onChange(value?.isValid() ? value.format("YYYY-MM-DD") : clearedValue)}
            />
          )
        }

        const input = {
          ...common,
          value: field.value ?? "",
          error: !!fieldState.error,
          required: config.required,
          helperText: fieldState.error?.message ?? config.helperText,
          onBlur: field.onBlur,
          onChange: field.onChange,
          inputRef: field.ref,
        }

        if (config.type === "select") {
          return (
            <SelectField
              {...input}
              options={config.options}
              onChange={(event) => field.onChange(event.target.value === "" ? clearedValue : event.target.value)}
            />
          )
        }

        if (config.type === "number") {
          return (
            <TextField
              {...input}
              type="number"
              onChange={(event) => {
                const value = event.target.value
                field.onChange(value === "" ? clearedValue : Number(value))
              }}
            />
          )
        }

        if (config.type === "checkbox") {
          return (
            <Box sx={{ mt: 0.5 }}>
              <Checkbox {...input} />
            </Box>
          )
        }

        return (
          <TextField
            {...input}
            type={config.type}
            minRows={config.type === "text" ? config.minRows : undefined}
            multiline={config.type === "text" ? config.multiline : undefined}
            onChange={(event) => field.onChange(event.target.value === "" ? clearedValue : event.target.value)}
          />
        )
      }}
    />
  )
}

export default function FormFields<T extends FieldValues>({ control, configs }: FormFieldsProps<T>) {
  return (
    <Stack gap={2}>
      {configs.map(({ fields }) => (
        <Stack
          sx={{ "& > *": { flex: "1 1 0", minWidth: "min(100%, 240px)" } }}
          gap={2}
          key={fields.map((field) => field.name).join(":")}
          flexWrap="wrap"
          direction="row"
        >
          {fields.map((config) => (
            <FormField
              key={config.name}
              config={config}
              control={control}
            />
          ))}
        </Stack>
      ))}
    </Stack>
  )
}
