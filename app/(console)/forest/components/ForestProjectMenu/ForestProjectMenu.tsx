import type { ForestProject } from "@lib/api/forest-projects"
import EnergySavingsLeafIcon from "@mui/icons-material/EnergySavingsLeaf"
import Box from "@mui/material/Box"
import Divider from "@mui/material/Divider"
import ListItemIcon from "@mui/material/ListItemIcon"
import Menu from "@mui/material/Menu"
import MenuItem from "@mui/material/MenuItem"
import Stack from "@mui/material/Stack"
import Step from "@mui/material/Step"
import type { StepIconProps } from "@mui/material/StepIcon"
import StepLabel from "@mui/material/StepLabel"
import Stepper from "@mui/material/Stepper"
import Typography from "@mui/material/Typography"

type ForestProjectMenuProps = {
  anchorEl: HTMLElement | null
  projects: readonly ForestProject[]
  onClose: () => void
  onSelect: (project: ForestProject) => void
}

function RankStepIcon({ active, className, completed }: StepIconProps) {
  return (
    <Box
      component="span"
      className={className}
      sx={(theme) => ({
        display: "block",
        width: 8,
        height: 8,
        borderRadius: "50%",
        backgroundColor: active || completed ? theme.palette.primary.main : theme.palette.text.disabled,
      })}
    />
  )
}

export default function ForestProjectMenu({ anchorEl, projects, onClose, onSelect }: ForestProjectMenuProps) {
  const projectMenuItems = projects.flatMap((project, index) => {
    const currentRank = project.current_digital_rank
    const targetRank = project.target_digital_rank
    return [
      <MenuItem
        key={project.project_id}
        onClick={() => onSelect(project)}
      >
        <ListItemIcon>
          <EnergySavingsLeafIcon
            color="success"
            fontSize="small"
          />
        </ListItemIcon>
        <Stack
          sx={{ width: "100%", minWidth: 0 }}
          gap={0.5}
        >
          <Typography
            noWrap
            sx={{ minWidth: 0 }}
            variant="body2"
          >
            {project.name}
          </Typography>
          {currentRank && targetRank ? (
            <Stepper
              sx={{ width: "100%" }}
              activeStep={0}
            >
              <Step>
                <StepLabel slots={{ stepIcon: RankStepIcon }}>{currentRank}</StepLabel>
              </Step>
              <Step>
                <StepLabel slots={{ stepIcon: RankStepIcon }}>{targetRank}</StepLabel>
              </Step>
            </Stepper>
          ) : null}
        </Stack>
      </MenuItem>,
      ...(index < projects.length - 1
        ? [
            <Divider
              key={index}
              component="li"
            />,
          ]
        : []),
    ]
  })

  return (
    <Menu
      open={Boolean(anchorEl)}
      anchorEl={anchorEl}
      slotProps={{ list: { dense: true }, paper: { sx: { maxWidth: 420 } } }}
      onClose={onClose}
    >
      {projectMenuItems}
    </Menu>
  )
}
