import { targetRankBars, type RankBarData } from "@(control)/house/data/target-rank-bars"
import type {
  ForestBranch,
  ForestGrove as ForestGroveData,
  ForestInterviewStatus,
  ForestTrunk,
  ForestViewData,
} from "@lib/types/forest-view"
import BarChartIcon from "@mui/icons-material/BarChart"
import FullscreenIcon from "@mui/icons-material/Fullscreen"
import FullscreenExitIcon from "@mui/icons-material/FullscreenExit"
import Box from "@mui/material/Box"
import Divider from "@mui/material/Divider"
import IconButton from "@mui/material/IconButton"
import Skeleton from "@mui/material/Skeleton"
import Tooltip from "@mui/material/Tooltip"
import Typography from "@mui/material/Typography"
import type { MouseEvent } from "react"
import styles from "../../page.module.css"
import type { BranchColor } from "../BranchButton/BranchButton"
import ForestGrove from "../ForestGrove/ForestGrove"

type ForestInsightMapProps = {
  insight: Pick<ForestViewData["insight"], "node_id" | "name">
  isLoading: boolean
  isExpanded: boolean
  forestView?: ForestViewData
  selectedRank: string | null
  selectedInterviewStatus: ForestInterviewStatus | null
  getBranchColor: (digitalRank: string | undefined) => BranchColor | undefined
  onToggleExpanded: (insightId: string | null) => void
  onOpenProjectsMenu: (
    event: MouseEvent<HTMLElement>,
    grove: ForestGroveData,
    trunk: ForestTrunk,
    branch: ForestBranch,
    insightLabel: string,
  ) => void
  onOpenRankBarPopover: (event: MouseEvent<HTMLElement>, rankBars: readonly RankBarData[]) => void
}

const insightStyles = new Map([
  ["Planning", styles.planning],
  ["Customer", styles.customer],
  ["TD", styles.td],
  ["Operations", styles.ops],
  ["Biz Support", styles.biz],
])

export default function ForestInsightMap({
  insight,
  isLoading,
  isExpanded,
  forestView,
  selectedRank,
  selectedInterviewStatus,
  getBranchColor,
  onToggleExpanded,
  onOpenProjectsMenu,
  onOpenRankBarPopover,
}: ForestInsightMapProps) {
  const id = insight.node_id
  const label = insight.name ?? "—"
  const rankBars = forestView
    ? [
        {
          year: "2026",
          ranks: Object.fromEntries(forestView.currentRankCounts.map((count, index) => [`R${index + 1}`, count])),
        },
        ...targetRankBars,
      ]
    : []

  return (
    <Box
      component="section"
      className={`${styles.forest} ${insightStyles.get(label) ?? ""} ${isExpanded ? styles.expanded : ""}`}
    >
      <Box className={styles.forestHeader}>
        <Typography
          noWrap
          variant="h6"
        >
          {label} Insight
        </Typography>
        <Box>
          <Tooltip title="成熟度分布">
            <IconButton
              size="small"
              color="primary"
              onClick={(event) => onOpenRankBarPopover(event, rankBars)}
              disabled={isLoading || !forestView}
            >
              <BarChartIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title={isExpanded ? "收合" : "展開"}>
            <IconButton
              size="small"
              color="primary"
              onClick={() => onToggleExpanded(isExpanded ? null : id)}
              disabled={!forestView}
            >
              {isExpanded ? <FullscreenExitIcon /> : <FullscreenIcon />}
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
      <Divider />
      <Box className={styles.groves}>
        {!forestView && isLoading ? (
          <Box className={styles.skeletons}>
            {Array.from({ length: 10 }).map((_unused, index) => (
              <Skeleton
                key={index}
                height={32}
                variant="rounded"
              />
            ))}
          </Box>
        ) : null}
        {forestView?.groves.map((grove) => {
          const isDimmed =
            selectedInterviewStatus !== null &&
            !grove.trunks.some((trunk) =>
              trunk.branches.some((branch) => branch.node.interview_status === selectedInterviewStatus),
            )

          return (
            <ForestGrove
              key={grove.node.node_id}
              grove={grove}
              isDimmed={isDimmed}
              selectedRank={selectedRank}
              isPendingHighlighted={
                selectedInterviewStatus === "pending" && grove.aggregateInterviewStatus === "pending"
              }
              selectedInterviewStatus={selectedInterviewStatus}
              onOpenBranch={(event, trunk, branch) => onOpenProjectsMenu(event, grove, trunk, branch, label)}
              getBranchColor={getBranchColor}
            />
          )
        })}
      </Box>
    </Box>
  )
}
