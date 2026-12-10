import Box from "@mui/material/Box"
import { compactRankColorForLabel, rankBarSegments, type RankCounts } from "./rankBarUtils"
import styles from "./RankBarCompact.module.css"

export default function RankBarCompact({ ranks }: { ranks: RankCounts | undefined }) {
  const segments = rankBarSegments(ranks)
  const visibleSegments = segments.some(([, count]) => count > 0) ? segments : []

  return (
    <Box
      aria-hidden="true"
      className={styles.bar}
    >
      {visibleSegments.map(([label, count]) => (
        <Box
          sx={{ flex: count === 0 ? "0 0 4px" : count, bgcolor: compactRankColorForLabel(label) }}
          key={label}
          className={styles.segment}
        />
      ))}
    </Box>
  )
}
