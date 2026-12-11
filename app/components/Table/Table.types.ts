import type { TableProps as MuiTableProps } from "@mui/material/Table"
import type { TableCellProps } from "@mui/material/TableCell"
import type { Key, ReactNode } from "react"

export type Config<Row> = {
  key: string
  header: ReactNode
  tooltip?: string
  alignment?: TableCellProps["align"]
  render?: (row: Row, index: number) => ReactNode
}

export type Page = {
  rows: number
  index: number
}

export type PaginationConfig = {
  page: Page
  rowsPerPageOptions?: number[]
  onPageChange: (page: Page) => void
} & (
  | { mode?: "client" }
  | {
      mode: "server"
      total: number
    }
)

export type TableProps<Row> = Omit<MuiTableProps, "children"> & {
  list?: readonly Row[]
  configs: readonly Config<Row>[]
  loading?: boolean
  pagination?: false | PaginationConfig
  getRowKey: (row: Row) => Key
}
