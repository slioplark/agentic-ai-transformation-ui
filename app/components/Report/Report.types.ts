import type { Report } from "@lib/api/reports"

export type ReportProps = {
  projectId: string
  reportResult: { data: Report | null | undefined; error: unknown; isLoading: boolean }
}

export type ReportEditDialogProps = {
  report: Report | null
  projectId: string
  onClose: () => void
}
