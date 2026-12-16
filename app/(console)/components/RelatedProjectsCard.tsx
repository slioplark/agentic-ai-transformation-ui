import { redeployHours, redeployTo, type ProjectData } from "@(control)/data/projects/projects.mock"
import PaperCard from "@app/components/PaperCard/PaperCard"
import TextButton from "@app/components/TextButton/TextButton"
import Box from "@mui/material/Box"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"

export default function RelatedProjectsCard({
  project,
  upstream,
  downstream,
  onProject,
}: {
  project: ProjectData
  upstream: ProjectData[]
  downstream: ProjectData[]
  onProject: (projectId: string) => void
}) {
  return (
    <>
      <PaperCard>
        <Typography variant="h4">上游依賴</Typography>
        <Stack gap={0.5}>
          {upstream.length ? (
            upstream.map((item) => (
              <Stack
                key={item.project_id}
                gap={0.5}
                direction="row"
                alignItems="center"
                justifyContent="space-between"
              >
                <Box>
                  <Typography variant="body2">{item.name}</Typography>
                  <Typography
                    color="text.secondary"
                    variant="caption"
                  >
                    {item.issue}
                  </Typography>
                </Box>
                <TextButton onClick={() => onProject(item.project_id)}>查看 →</TextButton>
              </Stack>
            ))
          ) : (
            <Typography
              color="text.secondary"
              variant="body2"
            >
              無已登錄的前置依賴。
            </Typography>
          )}
          {downstream.length ? (
            <Typography
              color="text.secondary"
              variant="caption"
            >
              下游：{downstream.map((item) => item.name).join("、")}
            </Typography>
          ) : null}
        </Stack>
      </PaperCard>
      {project.hours ? (
        <PaperCard>
          <Typography variant="h4">產能釋放與再投入</Typography>
          <Typography variant="body2">
            每月釋放 {project.hours} h，再投入 {redeployHours[project.project_id]} h 至「
            {redeployTo[project.project_id]}」。
          </Typography>
          <Typography
            color="text.secondary"
            variant="caption"
          >
            由流程 owner 驗證；未經財務認列，不視為現金收益。
          </Typography>
        </PaperCard>
      ) : null}
    </>
  )
}
