"use client"

import {
  createReport,
  getReportLatest,
  getReport,
  getReportHistory,
  reportsPath,
  type Report,
  type ReportCreate,
} from "@lib/api/reports"
import useSWR, { useSWRConfig } from "swr"
import useSWRMutation from "swr/mutation"

export function useReportLatest(projectId: string | null) {
  return useSWR(projectId ? [`${reportsPath}/latest`, projectId] : null, ([, id]) => getReportLatest(id), {
    revalidateOnFocus: false,
  })
}

export function useReportHistory(projectId: string | null) {
  return useSWR(projectId ? [`${reportsPath}/history`, projectId] : null, ([, id]) => getReportHistory(id), {
    revalidateOnFocus: false,
  })
}

export function useReport(reportId: string | null) {
  return useSWR(reportId ? `${reportsPath}/${encodeURIComponent(reportId)}` : null, () => getReport(reportId ?? ""), {
    revalidateOnFocus: false,
  })
}

export function useCreateReport() {
  const { mutate } = useSWRConfig()

  return useSWRMutation<Report, Error, typeof reportsPath, ReportCreate>(
    reportsPath,
    (_key, { arg }) => createReport(arg),
    {
      onSuccess: (report) => {
        if (!report.project_id) return
        void mutate([`${reportsPath}/latest`, report.project_id], report, { revalidate: false })
        void mutate([`${reportsPath}/history`, report.project_id])
      },
    },
  )
}
