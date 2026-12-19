"use client"

import HelpOutlineIcon from "@mui/icons-material/HelpOutline"
import Skeleton from "@mui/material/Skeleton"
import MuiTable from "@mui/material/Table"
import TableBody from "@mui/material/TableBody"
import TableCell from "@mui/material/TableCell"
import TableContainer from "@mui/material/TableContainer"
import TableHead from "@mui/material/TableHead"
import TablePagination from "@mui/material/TablePagination"
import TableRow from "@mui/material/TableRow"
import Tooltip from "@mui/material/Tooltip"
import type { TableProps } from "./Table.types"

export type { Config, Page, PaginationConfig, TableProps } from "./Table.types"

export default function Table<Row>({
  list = [],
  configs,
  loading = false,
  pagination = false,
  getRowKey,
  ...props
}: TableProps<Row>) {
  const count = pagination && pagination.mode === "server" ? pagination.total : list.length
  const rows = pagination ? pagination.page.rows : list.length
  const page = pagination
    ? pagination.mode === "server"
      ? pagination.page.index
      : Math.min(pagination.page.index, Math.max(0, Math.ceil(count / rows) - 1))
    : 0
  const pageStart = pagination ? page * rows : 0
  const visibleRows = pagination && pagination.mode !== "server" ? list.slice(pageStart, pageStart + rows) : list

  return (
    <>
      <TableContainer>
        <MuiTable
          {...props}
          aria-busy={loading}
        >
          <TableHead>
            <TableRow>
              {configs.map(({ key, header, tooltip, alignment }) => (
                <TableCell
                  key={key}
                  align={alignment}
                  scope="col"
                >
                  {tooltip ? (
                    <Tooltip
                      describeChild
                      title={tooltip}
                    >
                      <span tabIndex={0}>
                        {header}
                        <HelpOutlineIcon
                          sx={{ ml: 0.5, verticalAlign: "middle" }}
                          fontSize="inherit"
                        />
                      </span>
                    </Tooltip>
                  ) : (
                    header
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading
              ? Array.from({ length: 10 }, (_, index) => (
                  <TableRow key={index}>
                    {Array.from({ length: configs.length }, (_, cellIndex) => (
                      <TableCell key={cellIndex}>
                        <Skeleton />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              : visibleRows.map((rowData, index) => (
                  <TableRow key={getRowKey(rowData)}>
                    {configs.map(({ key, alignment, render }) => {
                      const value = render?.(rowData, pageStart + index)
                      return (
                        <TableCell
                          key={key}
                          align={alignment}
                        >
                          {value || "—"}
                        </TableCell>
                      )
                    })}
                  </TableRow>
                ))}
            {!loading && visibleRows.length === 0 ? (
              <TableRow>
                <TableCell
                  align="center"
                  colSpan={Math.max(1, configs.length)}
                >
                  無內容
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </MuiTable>
      </TableContainer>
      {pagination ? (
        <TablePagination
          page={page}
          count={count}
          disabled={loading}
          component="div"
          rowsPerPage={rows}
          labelRowsPerPage="每頁筆數："
          rowsPerPageOptions={pagination.rowsPerPageOptions ?? [10, 25, 100]}
          onPageChange={(_, index) => pagination.onPageChange({ rows, index })}
          onRowsPerPageChange={(event) => pagination.onPageChange({ rows: Number(event.target.value), index: 0 })}
        />
      ) : null}
    </>
  )
}
