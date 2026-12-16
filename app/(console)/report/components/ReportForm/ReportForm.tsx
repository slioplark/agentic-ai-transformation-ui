"use client"

import FormFields from "@app/components/FormFields/FormFields"
import PaperCard from "@app/components/PaperCard/PaperCard"
import Snackbar from "@app/components/Snackbar/Snackbar"
import { useAuth } from "@lib/hooks/use-auth"
import { useCreateReport, useReportLatest } from "@lib/hooks/use-reports"
import Alert from "@mui/material/Alert"
import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import { useEffect, useRef, useState } from "react"
import { useForm } from "react-hook-form"
import { getReportDefaultValues, hasInvalidReportGates, toReportCreate } from "../../report-data"
import type { ReportFormValues } from "../../report-form.types"
import styles from "./ReportForm.module.css"
import ReportMilestones from "./ReportMilestones"
import ReportTasks from "./ReportTasks"
import { contentConfigs, kpiConfigs, riskConfigs } from "./report-common-config"
import { deploymentConfigs } from "./report-deployment-config"

export default function ReportForm({ area, projectId }: { area: string; projectId: string }) {
  const submitting = useRef(false)
  const [saved, setSaved] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const { user } = useAuth()
  const { data: report, error, isLoading } = useReportLatest(projectId)
  const { trigger: createReport } = useCreateReport()

  const { control, reset, trigger, getValues } = useForm<ReportFormValues>({
    disabled: isLoading,
    defaultValues: getReportDefaultValues(projectId, report),
  })

  const invalidGates = hasInvalidReportGates(report)
  const saveDisabled = isLoading || !!error || invalidGates

  useEffect(() => {
    if (!isLoading && !error && report !== undefined) reset(getReportDefaultValues(projectId, report))
  }, [report, error, isLoading, projectId, reset])

  async function handleSave() {
    if (saveDisabled || submitting.current) return
    submitting.current = true
    setIsSaving(true)
    setSaved(false)
    try {
      if (!(await trigger(undefined, { shouldFocus: true }))) return
      await createReport(toReportCreate(user?.user_id, getValues(), projectId))
      setSaved(true)
    } catch {
      return
    } finally {
      submitting.current = false
      setIsSaving(false)
    }
  }

  return (
    <>
      <Box className={styles.layout}>
        <Stack className={styles.aside}>
          <PaperCard>
            <Typography variant="h5">填報提示</Typography>
            <Typography variant="body2">1. 先確認項目範圍與責任人。</Typography>
            <Typography variant="body2">2. 現況寫「已完成什麼、尚缺什麼」。</Typography>
            <Typography variant="body2">3. 下一步要有可交付的承諾。</Typography>
            <Typography variant="body2">4. 有阻塞請填解除日；需要決策請填決策人與期限。</Typography>
            <Typography variant="body2">5. 檢查前確認 D-gate 的日期及證據。</Typography>
            <Typography
              color="text.secondary"
              variant="body2"
            >
              每次儲存都會新增一筆填報紀錄。
            </Typography>
          </PaperCard>
          <Button
            variant="contained"
            loading={isSaving}
            disabled={saveDisabled}
            className={styles.desktopAction}
            onClick={handleSave}
          >
            儲存填報
          </Button>
        </Stack>
        <Stack className={styles.fields}>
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
          <ReportTasks
            control={control}
            isLoading={isLoading}
          />
          <PaperCard>
            <Typography variant="h5">04 · D-gate 預測與驗收紀錄</Typography>
            <Typography
              color="text.secondary"
              variant="body2"
            >
              權重固定且合計 100%。需依序完成；已驗收需填實際日期、首次通過結果與證據。
            </Typography>
            {invalidGates ? (
              <Alert severity="warning">既有 D-gate 包含無法辨識或重複的代碼，請先確認資料，避免儲存時遺失。</Alert>
            ) : null}
            <ReportMilestones control={control} />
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
          {area === "AI Infrastructure" ? (
            <PaperCard>
              <Typography variant="h5">06 · 基礎設施部署進度</Typography>
              <Typography
                color="text.secondary"
                variant="body2"
              >
                部署進度與 D-gate 交付進度分別填寫，不適用時可留空。
              </Typography>
              <FormFields
                control={control}
                configs={deploymentConfigs}
              />
            </PaperCard>
          ) : null}
          <Button
            variant="contained"
            loading={isSaving}
            disabled={saveDisabled}
            className={styles.mobileAction}
            onClick={handleSave}
          >
            儲存填報
          </Button>
        </Stack>
        {saved ? (
          <Snackbar
            message="填報已儲存。"
            severity="success"
            onDismiss={() => setSaved(false)}
          />
        ) : null}
      </Box>
    </>
  )
}
