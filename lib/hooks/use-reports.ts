"use client"

import { getReport, reportPath, saveReport, type Report, type ReportSave } from "@lib/api/reports"
import useSWR from "swr"
import useSWRMutation from "swr/mutation"

export function useReport(projectId: string | null) {
  return useSWR(projectId ? reportPath(projectId) : null, () => getReport(projectId ?? ""), {
    revalidateOnFocus: false,
  })
}

export function useSaveReport(projectId: string) {
  return useSWRMutation<Report, Error, string, ReportSave, Report | null>(
    reportPath(projectId),
    (_key, { arg }) => saveReport(arg, projectId),
    { revalidate: false, populateCache: true },
  )
}
