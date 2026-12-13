import FormFields from "@app/components/FormFields/FormFields"
import PaperCard from "@app/components/PaperCard/PaperCard"
import Typography from "@mui/material/Typography"
import type { Control } from "react-hook-form"
import type { ReportFormValues, ReportProject } from "../../report-form.types"
import { contentConfigs, kpiConfigs, riskConfigs } from "./report-common-config"
import ReportMilestones from "./ReportMilestones"
import ReportTasks from "./ReportTasks"

type ReportCommonFieldsProps = {
  control: Control<ReportFormValues>
  milestones: ReportProject["milestones"]
}

export default function ReportCommonFields({ control, milestones }: ReportCommonFieldsProps) {
  return (
    <>
      <PaperCard>
        <Typography variant="h5">01 · 項目內容與現況</Typography>
        <FormFields
          control={control}
          configs={contentConfigs}
        />
      </PaperCard>
      <PaperCard>
        <Typography variant="h5">02 · 風險、阻塞與待決策</Typography>
        <FormFields
          control={control}
          configs={riskConfigs}
        />
      </PaperCard>
      <ReportTasks control={control} />
      <PaperCard>
        <Typography variant="h5">04 · D-gate 預測與驗收紀錄</Typography>
        <Typography
          color="text.secondary"
          variant="body2"
        >
          權重固定且合計 100%。需依序完成；已驗收需填實際日期、首次通過結果與證據。
        </Typography>
        <ReportMilestones
          control={control}
          milestones={milestones}
        />
      </PaperCard>
      <PaperCard>
        <Typography variant="h5">05 · 專案 KPI</Typography>
        <Typography
          color="text.secondary"
          variant="body2"
        >
          勾選「本次已量測」時，請填寫本次實績及量測證據；未勾選表示本次尚未量測。
        </Typography>
        <FormFields
          control={control}
          configs={kpiConfigs}
        />
      </PaperCard>
    </>
  )
}
