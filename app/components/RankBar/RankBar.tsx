import Box from "@mui/material/Box"
import { rankBarSegments, rankColorForLabel, type RankCounts } from "./rankBarUtils"
import styles from "./RankBar.module.css"

export { rankColorForLabel, type RankCounts } from "./rankBarUtils"

export default function RankBar({ ranks }: { ranks: RankCounts }) {
  const segments = rankBarSegments(ranks)
  const visibleSegments = segments.some(([, count]) => count > 0) ? segments : []

  return (
    <Box className={styles.bar}>
      {visibleSegments.map(([label, count]) => (
        <Box
          sx={{ bgcolor: rankColorForLabel(label), color: "common.white", flex: count === 0 ? "0 0 0" : count }}
          key={label}
          className={styles.segment}
        >
          {count > 0 ? (
            <>
              <span className={styles.rankLabel}>{label.toUpperCase()}</span>
              <span className={styles.count}>{count}</span>
            </>
          ) : null}
        </Box>
      ))}
    </Box>
  )
}
