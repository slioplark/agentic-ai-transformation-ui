import type { ForestNode } from "@lib/api/forest-nodes"
import ButtonBase from "@mui/material/ButtonBase"
import { alpha } from "@mui/material/styles"
import type { MouseEventHandler } from "react"
import styles from "./BranchButton.module.css"

export type BranchColor = "error" | "warning" | "info" | "secondary" | "success"

type BranchButtonProps = {
  title: string
  count?: number
  color?: BranchColor
  dimmed?: boolean
  disabled?: boolean
  className?: string
  interviewStatus: ForestNode["interview_status"]
  onClick?: MouseEventHandler<HTMLButtonElement>
}

export default function BranchButton({
  title,
  count,
  color,
  dimmed,
  disabled,
  className,
  interviewStatus,
  onClick,
}: BranchButtonProps) {
  return (
    <ButtonBase
      disabled={disabled}
      className={[styles.branch, className].filter(Boolean).join(" ")}
      sx={(theme) => {
        const palette = color
          ? theme.palette[color]
          : { main: theme.palette.grey[500], contrastText: theme.palette.common.white }

        return {
          opacity: dimmed ? 0.28 : 1,
          transition: theme.transitions.create("opacity"),
          color:
            interviewStatus === "pending"
              ? theme.palette.text.disabled
              : interviewStatus === "completed"
                ? palette.contrastText
                : theme.palette.text.primary,
          backgroundColor: interviewStatus === "completed" ? palette.main : alpha(palette.main, 0.16),
        }
      }}
      onClick={onClick}
    >
      <span className={styles.title}>{title}</span>
      {count ? <span className={styles.count}>{count}</span> : null}
    </ButtonBase>
  )
}
