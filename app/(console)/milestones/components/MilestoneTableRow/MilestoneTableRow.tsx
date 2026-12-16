import {
  actualProgress,
  daysBetween,
  formatDate,
  plannedProgress,
  projectStatus,
  snapshot,
  type ProjectData,
} from "@(control)/data/projects/projects.mock"
import StatusChip from "@app/components/StatusChip/StatusChip"
import ThresholdProgress from "@app/components/ThresholdProgress/ThresholdProgress"
import Box from "@mui/material/Box"
import Chip from "@mui/material/Chip"
import TableCell from "@mui/material/TableCell"
import TableRow from "@mui/material/TableRow"
import Typography from "@mui/material/Typography"
import styles from "./MilestoneTableRow.module.css"

const statusLabels = { error: "紅燈 / 阻塞", warning: "黃燈 / 風險", success: "綠燈 / 依計畫" } as const

const percentage = (project: ProjectData) => {
  const { kpi_actual, kpi_target, kpi_baseline } = project
  if (kpi_actual === null || kpi_target === kpi_baseline) return null
  return Math.round(Math.min(1, Math.max(0, (kpi_actual - kpi_baseline) / (kpi_target - kpi_baseline))) * 100)
}

export default function MilestoneTableRow({
  onOpen,
  project,
}: {
  onOpen: (project: ProjectData) => void
  project: ProjectData
}) {
  const stale = daysBetween(project.updated, snapshot) > 7
  const status = projectStatus(project)
  const actual = actualProgress(project)
  const planned = plannedProgress(project)
  const nextGate = project.gates.find((gate) => !gate.is_done)
  const attainment = percentage(project)
  const delay = nextGate ? daysBetween(nextGate.baseline_date, nextGate.forecast_date) : 0

  return (
    <TableRow
      hover
      role="button"
      onClick={() => onOpen(project)}
      tabIndex={0}
      className={styles.row}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          onOpen(project)
        }
      }}
    >
      <TableCell>
        <Typography
          variant="body2"
          fontWeight={700}
        >
          {project.name}
        </Typography>
        <Typography
          color="text.secondary"
          variant="caption"
        >
          {project.area} · {project.project}
        </Typography>
      </TableCell>
      <TableCell>
        <Box className={styles.cellStack}>
          <StatusChip
            sx={{ justifySelf: "start" }}
            label={statusLabels[status]}
            color={status}
          />
          <Typography
            color="text.secondary"
            variant="caption"
          >
            {project.issue}
          </Typography>
        </Box>
      </TableCell>
      <TableCell>
        <Box className={styles.cellStack}>
          <Typography variant="body2">
            {actual}% / {planned}%
          </Typography>
          <ThresholdProgress
            color={status}
            value={actual}
            threshold={planned}
          />
        </Box>
      </TableCell>
      <TableCell>
        <Box className={styles.cellStack}>
          <Typography variant="body2">{project.kpi_name}</Typography>
          <Typography
            color="text.secondary"
            variant="caption"
          >
            {project.kpi_baseline} → {project.kpi_target} {project.kpi_unit} ·{" "}
            {project.kpi_actual === null ? "尚未量測" : `實際 ${project.kpi_actual}`}
          </Typography>
          {attainment === null ? null : (
            <Typography
              color={`${status}.main`}
              variant="caption"
              fontWeight={700}
            >
              達成 {attainment}%
            </Typography>
          )}
        </Box>
      </TableCell>
      <TableCell>
        <Typography variant="body2">{project.owner}</Typography>
        <Typography
          color="text.secondary"
          variant="caption"
        >
          Sponsor：{project.sponsor}
        </Typography>
      </TableCell>
      <TableCell>
        {nextGate ? (
          <Box className={styles.cellStack}>
            <Typography variant="body2">{nextGate.gate_name}</Typography>
            <Typography
              color="text.secondary"
              variant="caption"
              className={styles.date}
            >
              {formatDate(nextGate.baseline_date)} → {formatDate(nextGate.forecast_date)}
            </Typography>
            <Typography
              color={delay > 0 ? "error.main" : "text.secondary"}
              variant="caption"
            >
              {delay > 0 ? `預測延後 ${delay} 天` : "預測如期"}
            </Typography>
          </Box>
        ) : (
          <Typography variant="body2">已完成 D5 驗收</Typography>
        )}
      </TableCell>
      <TableCell>
        <Box className={styles.cellStack}>
          <Typography
            variant="body2"
            className={styles.date}
          >
            {formatDate(project.updated)}
          </Typography>
          {stale ? (
            <Chip
              size="small"
              label="資料待更新"
            />
          ) : null}
        </Box>
      </TableCell>
    </TableRow>
  )
}
