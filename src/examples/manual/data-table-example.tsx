import { DataTable } from "@/components/ui/data-table"
import type { ColumnDef } from "@tanstack/react-table"

type Surface = { name: string; category: string; revision: number }
const columns: ColumnDef<Surface>[] = [
  { accessorKey:"name", header:"Name" }, { accessorKey:"category", header:"Category" }, { accessorKey:"revision", header:"Revision" },
]
const data: Surface[] = [
  { name:"Lens",category:"Control",revision:4 }, { name:"Tray",category:"Navigation",revision:2 },
  { name:"Pane",category:"Overlay",revision:3 }, { name:"Drop",category:"Overlay",revision:1 },
]

export default function DataTableExample() {
  return <div className="w-full"><DataTable columns={columns} data={data} pageSize={3} filterColumn="name" label="Material inventory"/></div>
}
