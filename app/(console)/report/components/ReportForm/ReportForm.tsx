"use client"

import FormFields from "@app/components/FormFields/FormFields"
import PaperCard from "@app/components/PaperCard/PaperCard"
import Alert from "@mui/material/Alert"
import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { getReportDefaultValues } from "../../report-data"
import type { ReportFormValues, ReportProject } from "../../report-form.types"
import ReportCommonFields from "./ReportCommonFields"
import styles from "./ReportForm.module.css"
import { deploymentConfigs } from "./report-deployment-config"
import { getInsightConfigs } from "./report-insight-config"

export default function ReportForm({ project }: { project: ReportProject }) {
  const [checked, setChecked] = useState(false)
  const defaults = getReportDefaultValues(project)
  const {
    control,
    formState: { isValidating },
    trigger,
  } = useForm<ReportFormValues>({
    defaultValues: defaults,
  })
  const extraSection =
    project.area === "Insight Solutions"
      ? {
          title: "06 · Insight／BU 現況",
          configs: getInsightConfigs(defaults.topTasks.length),
          description: "Forest View R1–R5 基準不會因待辦完成自動晉級。以下填寫 Top task 滿足度與待遷移數量。",
        }
      : project.deployment
        ? {
            title: "06 · 基礎設施部署進度",
            configs: deploymentConfigs,
            description: "部署進度與 D-gate 交付進度分別填寫，各項基礎設施使用相同欄位。",
          }
        : null

  async function handleCheck() {
    setChecked(await trigger(undefined, { shouldFocus: true }))
  }

  return (
    <Box
      component="form"
      className={styles.layout}
      onChange={() => setChecked(false)}
      onSubmit={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if (
          event.key === "Enter" &&
          !event.defaultPrevented &&
          event.target instanceof HTMLInputElement &&
          (event.target.type === "text" || event.target.type === "number")
        ) {
          event.preventDefault()
          if (!isValidating) void handleCheck()
        }
      }}
      onClickCapture={() => setChecked(false)}
    >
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
            目前提供填報檢查，尚未開放儲存。
          </Typography>
        </PaperCard>
        <Button
          type="button"
          variant="contained"
          disabled={isValidating}
          className={styles.desktopAction}
          onClick={handleCheck}
        >
          檢查填報
        </Button>
      </Stack>
      <Stack className={styles.fields}>
        {checked ? <Alert severity="success">填報內容檢查通過，尚未儲存。</Alert> : null}
        <ReportCommonFields
          control={control}
          milestones={project.milestones}
        />
        {extraSection ? (
          <PaperCard>
            <Typography variant="h5">{extraSection.title}</Typography>
            <Typography
              color="text.secondary"
              variant="body2"
            >
              {extraSection.description}
            </Typography>
            <FormFields
              control={control}
              configs={extraSection.configs}
            />
          </PaperCard>
        ) : null}
        <Button
          type="button"
          variant="contained"
          disabled={isValidating}
          className={styles.mobileAction}
          onClick={handleCheck}
        >
          檢查填報
        </Button>
      </Stack>
    </Box>
  )
}
