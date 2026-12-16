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
import Tab from "@mui/material/Tab"
import Tabs from "@mui/material/Tabs"
import Typography from "@mui/material/Typography"
import { useEffect, useId, useRef, useState } from "react"
import { useForm, type FieldPath } from "react-hook-form"
import { getReportDefaultValues, hasInvalidReportGates, toReportCreate } from "../../report-data"
import type { ReportFormValues } from "../../report-form.types"
import styles from "./ReportForm.module.css"
import ReportMilestones from "./ReportMilestones"
import ReportTasks from "./ReportTasks"
import { contentConfigs, kpiConfigs, riskConfigs } from "./report-common-config"
import { deploymentConfigs } from "./report-deployment-config"

const reportTabs = [
  { tab: "content", label: "內容與現況" },
  { tab: "risk", label: "風險與待辦" },
  { tab: "gates", label: "D-gate" },
  { tab: "kpi", label: "KPI" },
  { tab: "deployment", label: "部署進度" },
] as const

type ReportTab = (typeof reportTabs)[number]["tab"]
type TabSelection = {
  tab: ReportTab
  field?: FieldPath<ReportFormValues>
}

export default function ReportForm({ area, projectId }: { area: string; projectId: string }) {
  const formId = useId()
  const submitting = useRef(false)
  const [saved, setSaved] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [selection, setSelection] = useState<TabSelection>({ tab: "content" })

  const { user } = useAuth()
  const { data: report, error, isLoading } = useReportLatest(projectId)
  const { trigger: createReport } = useCreateReport()

  const { reset, control, trigger, setFocus, getValues, getFieldState } = useForm<ReportFormValues>({
    disabled: isLoading,
    defaultValues: getReportDefaultValues(projectId, report),
  })

  const showDeployment = area === "AI Infrastructure"
  const tabs = reportTabs.filter(({ tab }) => tab !== "deployment" || showDeployment)
  const activeTab = !showDeployment && selection.tab === "deployment" ? "content" : selection.tab
  const invalidGates = hasInvalidReportGates(report)
  const saveDisabled = isLoading || !!error || invalidGates

  useEffect(() => {
    if (!isLoading && !error && report !== undefined) reset(getReportDefaultValues(projectId, report))
  }, [report, error, isLoading, projectId, reset])

  useEffect(() => {
    if (selection.field && selection.tab === activeTab) setFocus(selection.field)
  }, [activeTab, selection, setFocus])

  function revealFirstInvalidField() {
    for (const { tab } of tabs) {
      const panel = document.getElementById(`${formId}-${tab}`)
      if (!panel) continue

      // Use rendered field order, including dynamically added tasks.
      const fields = Array.from(
        panel.querySelectorAll<HTMLInputElement>("[name]"),
        ({ name }) => name as FieldPath<ReportFormValues>,
      )
      const field = fields.find((name) => getFieldState(name).invalid)
      if (field) {
        setSelection({ tab, field })
        return
      }
    }
  }

  async function handleSave() {
    if (saveDisabled || submitting.current) return
    submitting.current = true
    setIsSaving(true)
    setSaved(false)
    try {
      if (!(await trigger())) {
        revealFirstInvalidField()
        return
      }
      await createReport(toReportCreate(user?.user_id, getValues(), projectId))
      setSaved(true)
    } catch {
      return
    } finally {
      submitting.current = false
      setIsSaving(false)
    }
  }

  const panels = {
    kpi: (
      <PaperCard>
        <Typography variant="h5">專案 KPI</Typography>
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
    ),
    risk: (
      <Stack gap={2}>
        <PaperCard>
          <Typography variant="h5">風險、阻塞與待決策</Typography>
          <FormFields
            control={control}
            configs={riskConfigs}
          />
        </PaperCard>
        <ReportTasks
          control={control}
          isLoading={isLoading}
        />
      </Stack>
    ),
    gates: (
      <PaperCard>
        <Typography variant="h5">D-gate 預測與驗收紀錄</Typography>
        <Typography
          color="text.secondary"
          variant="body2"
        >
          權重固定且合計 100%。需依序完成；已驗收需填實際日期、首次通過結果與證據。
        </Typography>
        <ReportMilestones control={control} />
      </PaperCard>
    ),
    content: (
      <PaperCard>
        <Typography variant="h5">項目內容與現況</Typography>
        <FormFields
          control={control}
          configs={contentConfigs}
        />
      </PaperCard>
    ),
    deployment: (
      <PaperCard>
        <Typography variant="h5">基礎設施部署進度</Typography>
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
    ),
  }

  return (
    <Box className={styles.layout}>
      <Stack className={styles.fields}>
        <Tabs
          allowScrollButtonsMobile
          value={activeTab}
          variant="scrollable"
          scrollButtons="auto"
          onChange={(_, tab: ReportTab) => setSelection({ tab })}
        >
          {tabs.map(({ tab, label }) => (
            <Tab
              key={tab}
              label={label}
              value={tab}
              aria-controls={`${formId}-${tab}`}
            />
          ))}
        </Tabs>
        {invalidGates ? (
          <Alert severity="warning">既有 D-gate 包含無法辨識或重複的代碼，請先確認資料，避免儲存時遺失。</Alert>
        ) : null}
        {tabs.map(({ tab }) => (
          <div
            id={`${formId}-${tab}`}
            key={tab}
            role="tabpanel"
            hidden={activeTab !== tab}
          >
            {panels[tab]}
          </div>
        ))}
      </Stack>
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
          type="button"
          variant="contained"
          loading={isSaving}
          disabled={saveDisabled}
          className={styles.action}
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
  )
}
