import { daysBetween, type Milestone } from "@(control)/data/projects/projects.mock"
import PaperCard from "@app/components/PaperCard/PaperCard"
import StatusChip from "@app/components/StatusChip/StatusChip"
import Table, { type Config } from "@app/components/Table/Table"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import type { ReactNode } from "react"

type Gate = Omit<Milestone, "evidence"> & {
  evidence?: ReactNode
  baselineDisplay: ReactNode
  forecastDisplay: ReactNode
}

const criteria = [
  "範疇、目標、owner 與原訂時程簽核",
  "必要介面、資料與權限確認，設計通過審查",
  "功能完成並通過整合測試",
  "核定測試集達標，業務 owner 確認 Rx 證據",
  "業務驗收、維運交接與責任確認",
]

export default function DigitalGateCard({
  gates,
  caption,
  isLoading = false,
  isUnavailable = false,
}: {
  gates: Gate[]
  caption: string
  isLoading?: boolean
  isUnavailable?: boolean
}) {
  const configs: Config<Gate>[] = [
    {
      key: "gate",
      header: "關卡 / 驗收條件",
      render: (gate, index) => (
        <>
          <Typography variant="body2">{gate.gate_name}</Typography>
          <Typography
            color="text.secondary"
            variant="caption"
          >
            {criteria[index]}
          </Typography>
        </>
      ),
    },
    {
      key: "weight",
      header: "權重",
      alignment: "center",
      render: (gate) => `${gate.weight_percent}%`,
    },
    {
      key: "baseline",
      header: "原訂",
      render: (gate) => gate.baselineDisplay,
    },
    {
      key: "forecast",
      header: "預測 / 實際",
      render: (gate) => <Typography variant="body2">{gate.forecastDisplay}</Typography>,
    },
    {
      key: "status",
      header: "狀態",
      render: (gate) => {
        if (isUnavailable) return null
        const delay = gate.baseline_date && gate.forecast_date ? daysBetween(gate.baseline_date, gate.forecast_date) : 0

        return (
          <StatusChip
            label={gate.is_done ? "已驗收" : delay > 0 ? `預測延後 ${delay} 天` : "未完成"}
            color={gate.is_done ? "success" : delay > 0 ? "error" : undefined}
          />
        )
      },
    },
    {
      key: "evidence",
      header: "證據",
      render: (gate) => gate.evidence,
    },
  ]

  return (
    <PaperCard>
      <Stack gap={0.5}>
        <Typography variant="h4">D-gate · 排程基準與實際</Typography>
        <Typography
          color="text.secondary"
          variant="caption"
        >
          {caption}
        </Typography>
      </Stack>
      <Table
        list={gates}
        configs={configs}
        loading={isLoading}
        getRowKey={(gate) => gate.gate_name}
      />
    </PaperCard>
  )
}
