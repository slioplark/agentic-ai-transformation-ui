import type { ProjectData } from "@(control)/data/projects/projects.mock"
import ReportLink from "@(control)/report/components/ReportLink"
import DrawerHeaderActions, {
  DrawerBackButton,
  type DrawerNavigation,
} from "@app/components/Drawer/DrawerHeaderActions"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"

export default function HouseProjectDrawerHeader({
  project,
  navigation,
}: {
  project: ProjectData
  navigation: DrawerNavigation
}) {
  return (
    <Stack
      gap={1}
      direction="row"
      alignItems="center"
      justifyContent="space-between"
    >
      <Stack
        gap={1}
        direction="row"
        alignItems="center"
      >
        <DrawerBackButton onBack={navigation.onBack} />
        <Typography
          sx={{ mx: "5px" }}
          color="secondary.main"
          variant="body2"
        >
          {project.area} / {project.project_id.toUpperCase()}
        </Typography>
      </Stack>
      <DrawerHeaderActions onClose={navigation.onClose}>
        <ReportLink projectId={project.project_id} />
      </DrawerHeaderActions>
    </Stack>
  )
}
