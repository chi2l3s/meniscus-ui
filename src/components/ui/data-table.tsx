"use client"

import { glassContact } from "@/lib/glass-contact"
import * as React from "react"
import {
  flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel,
  type ColumnDef, useReactTable,
} from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useGlassSurface } from "@/lib/use-glass-surface"

function DataTable<TData, TValue>({
  columns, data, filterColumn, pageSize = 10, label = "Data table",
}: {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  filterColumn?: string
  pageSize?: number
  label?: string
}) {
  const surface = useGlassSurface<HTMLDivElement>(undefined, .75)
  const table = useReactTable({
    data, columns, initialState: { pagination: { pageIndex: 0, pageSize } },
    getCoreRowModel: getCoreRowModel(), getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(), getPaginationRowModel: getPaginationRowModel(),
  })
  const column = filterColumn ? table.getColumn(filterColumn) : undefined
  const { pageIndex } = table.getState().pagination
  return <div className="grid min-w-0 gap-3">
    {column && <Input aria-label={"Filter by "+filterColumn} placeholder={"Filter by "+filterColumn+"…"}
      value={String(column.getFilterValue() ?? "")} onChange={e=>column.setFilterValue(e.target.value)}/>}
    <div data-slot="data-table-surface" ref={surface}>
      <Table aria-label={label}>
        <TableHeader>{table.getHeaderGroups().map(group=><TableRow key={group.id}>{group.headers.map(header=>{
          const sort = header.column.getIsSorted()
          const title = flexRender(header.column.columnDef.header,header.getContext())
          return <TableHead key={header.id} colSpan={header.colSpan} aria-sort={sort==="asc"?"ascending":sort==="desc"?"descending":header.column.getCanSort()?"none":undefined}>
            {header.isPlaceholder ? null : header.column.getCanSort() && typeof header.column.columnDef.header === "string"
              ? <button {...glassContact} data-slot="table-sort" type="button" onClick={header.column.getToggleSortingHandler()}>{title}{sort ? (sort==="asc"?" ↑":" ↓") : ""}</button> : title}
          </TableHead>
        })}</TableRow>)}</TableHeader>
        <TableBody>{table.getRowModel().rows.length
          ? table.getRowModel().rows.map(row=><TableRow key={row.id}>{row.getVisibleCells().map(cell=><TableCell key={cell.id}>
            {flexRender(cell.column.columnDef.cell,cell.getContext())}
          </TableCell>)}</TableRow>)
          : <TableRow><TableCell colSpan={columns.length}>No results.</TableCell></TableRow>}</TableBody>
      </Table>
    </div>
    <div className="flex flex-wrap items-center justify-end gap-2">
      <span className="text-xs text-muted-foreground" aria-live="polite">Page {pageIndex+1} of {Math.max(1,table.getPageCount())}</span>
      <Button variant="outline" size="sm" disabled={!table.getCanPreviousPage()} onClick={()=>table.previousPage()}>Previous</Button>
      <Button variant="outline" size="sm" disabled={!table.getCanNextPage()} onClick={()=>table.nextPage()}>Next</Button>
    </div>
  </div>
}

export { DataTable }
