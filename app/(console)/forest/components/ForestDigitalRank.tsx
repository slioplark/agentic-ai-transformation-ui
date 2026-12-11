import Box from "@mui/material/Box"
import Step from "@mui/material/Step"
import type { StepIconProps } from "@mui/material/StepIcon"
import StepLabel from "@mui/material/StepLabel"
import Stepper from "@mui/material/Stepper"

function RankStepIcon({ active, className, completed }: StepIconProps) {
  return (
    <Box
      sx={(theme) => ({
        display: "block",
        width: 8,
        height: 8,
        borderRadius: "50%",
        backgroundColor: active || completed ? theme.palette.primary.main : theme.palette.text.disabled,
      })}
      component="span"
      className={className}
    />
  )
}

export default function ForestDigitalRank({ currentRank, targetRank }: { currentRank: string; targetRank: string }) {
  return (
    <Stepper
      sx={{ minWidth: 100, width: "100%" }}
      activeStep={0}
    >
      <Step sx={{ mr: 1 }}>
        <StepLabel slots={{ stepIcon: RankStepIcon }}>{currentRank}</StepLabel>
      </Step>
      <Step>
        <StepLabel slots={{ stepIcon: RankStepIcon }}>{targetRank}</StepLabel>
      </Step>
    </Stepper>
  )
}
