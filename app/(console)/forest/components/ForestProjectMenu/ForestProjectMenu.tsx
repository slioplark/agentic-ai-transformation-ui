import type { ForestProject } from "@lib/api/forest-projects"
import EnergySavingsLeafIcon from "@mui/icons-material/EnergySavingsLeaf"
import Divider from "@mui/material/Divider"
import ListItemIcon from "@mui/material/ListItemIcon"
import Menu from "@mui/material/Menu"
import MenuItem from "@mui/material/MenuItem"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import ForestDigitalRank from "../ForestDigitalRank"

type ForestProjectMenuProps = {
  anchorEl: HTMLElement | null
  projects: readonly ForestProject[]
  onClose: () => void
  onSelect: (project: ForestProject) => void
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
            <ForestDigitalRank
              targetRank={targetRank}
              currentRank={currentRank}
            />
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
