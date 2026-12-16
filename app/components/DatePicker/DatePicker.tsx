"use client"

import Box from "@mui/material/Box"
import Stack from "@mui/material/Stack"
import { styled } from "@mui/material/styles"
import Typography from "@mui/material/Typography"
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs"
import { DatePicker as MuiDatePicker, type DatePickerProps } from "@mui/x-date-pickers/DatePicker"
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider"

const StyledDatePicker = styled(MuiDatePicker)(({ theme }) => ({
  "& .MuiPickersInputBase-root": {
    color: theme.palette.text.primary,
    backgroundColor: theme.palette.background.paper,
  },
  "& .MuiButtonBase-root": {
    color: theme.palette.text.primary,
  },
  "& .Mui-disabled": {
    color: theme.palette.text.primary,
    cursor: "not-allowed",
  },
}))

export default function DatePicker({ label, required, slotProps, ...props }: DatePickerProps & { required?: boolean }) {
  const textFieldProps = slotProps?.textField

  return (
    <Stack gap={0.5}>
      {label != null ? (
        <Typography variant="h6">
          {label}
          {required ? (
            <Box
              color="error.main"
              component="span"
            >
              {" *"}
            </Box>
          ) : null}
        </Typography>
      ) : null}
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <StyledDatePicker
          {...props}
          format="YYYY/MM/DD"
          slotProps={{
            ...slotProps,
            textField: (ownerState) => ({
              ...(typeof textFieldProps === "function" ? textFieldProps(ownerState) : textFieldProps),
              ...(required === undefined ? {} : { required }),
            }),
          }}
        />
      </LocalizationProvider>
    </Stack>
  )
}
