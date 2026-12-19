import type {
  ForestBranch,
  ForestGrove as ForestGroveData,
  ForestInterviewStatus,
  ForestTrunk,
} from "@lib/types/forest-view"
import TextBadge from "@app/components/TextBadge/TextBadge"
import Box from "@mui/material/Box"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import type { MouseEvent } from "react"
import styles from "../../page.module.css"
import BranchButton, { type BranchColor } from "../BranchButton/BranchButton"

type ForestGroveProps = {
  grove: ForestGroveData
  isDimmed: boolean
  selectedRank: string | null
  isPendingHighlighted: boolean
  selectedInterviewStatus: ForestInterviewStatus | null
  onOpenBranch: (event: MouseEvent<HTMLButtonElement>, trunk: ForestTrunk, branch: ForestBranch) => void
  getBranchColor: (digitalRank: string | undefined) => BranchColor | undefined
}

export default function ForestGrove({
  grove,
  isDimmed,
  selectedRank,
  isPendingHighlighted,
  selectedInterviewStatus,
  onOpenBranch,
  getBranchColor,
}: ForestGroveProps) {
  const renderBranch = (trunk: ForestTrunk, branch: ForestBranch) => {
    const isBranchDimmed =
      (selectedRank !== null && branch.node.digital_rank !== selectedRank) ||
      (selectedInterviewStatus !== null && branch.node.interview_status !== selectedInterviewStatus)

    return (
      <BranchButton
        key={branch.node.node_id}
        count={branch.projects.length}
        title={branch.node.name ?? ""}
        color={getBranchColor(branch.node.digital_rank ?? undefined)}
        dimmed={isBranchDimmed}
        disabled={branch.projects.length === 0}
        interviewStatus={branch.node.interview_status}
        onClick={(event) => onOpenBranch(event, trunk, branch)}
      />
    )
  }

  const renderTrunk = (trunk: ForestTrunk) => (
    <Stack
      sx={trunk.node.name ? { p: 0.5, borderRadius: 1, backgroundColor: "action.hover" } : undefined}
      key={trunk.node.node_id}
      gap={0.5}
    >
      {trunk.node.name ? (
        <TextBadge
          size="small"
          label={trunk.node.name}
          color="primary"
          variant="outlined"
        />
      ) : null}
      <Box className={styles.branches}>{trunk.branches.map((branch) => renderBranch(trunk, branch))}</Box>
    </Stack>
  )

  return (
    <Box
      className={styles.block}
      sx={(theme) => ({
        opacity: isDimmed ? 0.28 : 1,
        transition: theme.transitions.create("opacity"),
      })}
    >
      {grove.aggregateInterviewStatus === "ongoing" ? (
        <Box
          sx={{ color: "success.main" }}
          component="svg"
          focusable="false"
          className={styles.progressBorder}
          aria-hidden="true"
        >
          <rect
            x="1"
            y="1"
            rx="7"
            fill="none"
            width="calc(100% - 2px)"
            height="calc(100% - 2px)"
            pathLength="100"
          />
        </Box>
      ) : null}
      {isPendingHighlighted ? (
        <Box
          className={styles.pendingInterviewBorder}
          sx={(theme) => ({
            border: `2px dashed ${theme.palette.primary.main}`,
            boxSizing: "border-box",
          })}
        />
      ) : null}
      <Stack
        sx={{ px: 0.5 }}
        flexWrap="wrap"
        direction="row"
        alignItems="center"
      >
        <Typography
          sx={{ mr: 0.5 }}
          variant="subtitle2"
        >
          {grove.node.name}
        </Typography>
        {grove.node.dept ? (
          <TextBadge
            size="small"
            label={grove.node.dept}
            color="primary"
          />
        ) : null}
      </Stack>
      <Stack
        gap={0.5}
        className={styles.branchArea}
      >
        {grove.trunks.filter((trunk) => trunk.branches.length > 0).map(renderTrunk)}
      </Stack>
    </Box>
  )
}
