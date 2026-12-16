import { formatDate, type ProjectData } from "@(control)/data/projects/projects.mock"
import DeploymentStages from "@app/components/DeploymentStages/DeploymentStages"
import PaperCard from "@app/components/PaperCard/PaperCard"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"

export default function DeploymentProgress({ project }: { project: ProjectData }) {
  return project.deploy_baseline_date && project.deploy_forecast_date ? (
    <PaperCard>
      <Typography variant="h4">部署進度</Typography>
      <Stack gap={0.5}>
        <DeploymentStages project={project} />
        <Typography
          color="text.secondary"
          variant="caption"
        >
          原訂 {formatDate(project.deploy_baseline_date)} · 預測 {formatDate(project.deploy_forecast_date)}
        </Typography>
      </Stack>
    </PaperCard>
  ) : null
}
