import { useForestViews } from "@(control)/components/ForestView/useForestViews"
import type { Insight } from "@(control)/house/data/house.mock"
import PaperCard from "@app/components/PaperCard/PaperCard"
import RankBar from "@app/components/RankBar/RankBar"
import { Box, Stack } from "@mui/material"
import Skeleton from "@mui/material/Skeleton"
import Typography from "@mui/material/Typography"
import { targetRankBars } from "@(control)/house/data/target-rank-bars"
import HouseForestTree from "../HouseForestTree/HouseForestTree"

export default function HouseForestView({ insight }: { insight: Insight }) {
  const { data: forestViews, error, isLoading } = useForestViews()
  const forestView = forestViews?.find((view) => view.insight.name === insight.name)
  const ranks = Object.fromEntries(forestView?.currentRankCounts?.map((count, index) => [`R${index + 1}`, count]) ?? [])
  const rankBars = [{ year: "2026", ranks: ranks }, ...targetRankBars]

  return (
    <PaperCard>
      <Typography variant="h5">Forest View</Typography>
      <Stack gap={1}>
        {isLoading ? (
          <Box>
            <Skeleton height={32} />
            <Skeleton height={32} />
            <Skeleton height={32} />
          </Box>
        ) : !error && forestView?.currentRankCounts ? (
          <>
            {rankBars.map(({ year, ranks }) => (
              <Stack
                sx={{ "& > :last-child": { flex: 1 } }}
                key={year}
                gap={1}
                direction="row"
                alignItems="center"
              >
                <Typography
                  sx={{ width: 40, flexShrink: 0 }}
                  variant="body2"
                >
                  {year}
                </Typography>
                <RankBar ranks={ranks} />
              </Stack>
            ))}
          </>
        ) : null}
        <HouseForestTree
          id={insight.id}
          label={`${insight.name} ${insight.chineseName}`}
          groves={forestView?.groves ?? []}
        />
      </Stack>
    </PaperCard>
  )
}
