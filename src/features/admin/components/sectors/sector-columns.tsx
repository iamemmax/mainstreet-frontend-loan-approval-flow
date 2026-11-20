"use client"

import type { ColumnDef } from "@tanstack/react-table"
import { toast } from "sonner"
import { usePatchSector } from "@/features/api/sectors/patch-sector"
import type { Sector } from "@/features/api/types/sectors/sectors.types"
import { ActiveToggle } from "../active-toggle"
import { LastChanged } from "../last-changed"
import { SectorRowActions } from "./sector-row-actions"

/** Switches a sector on or off for new applications. */
function SectorActiveToggle({ sector }: { sector: Sector }) {
  const { mutate: patchSector, isPending } = usePatchSector()
  const onChange = (is_active: boolean) =>
    patchSector(
      { id: sector.id, patch: { is_active } },
      { onSuccess: () => toast.success(`${sector.name} ${is_active ? "switched on" : "switched off"}`) },
    )
  return <ActiveToggle name={sector.name} isActive={sector.is_active} isPending={isPending} onChange={onChange} />
}

export const sectorColumns: ColumnDef<Sector>[] = [
  {
    id: "name",
    header: "Sector",
    cell: ({ row: { original: sector } }) => (
      <div className="min-w-0 max-w-md">
        <div className="font-medium">{sector.name}</div>
        {sector.description && <div className="truncate text-xs text-muted-foreground">{sector.description}</div>}
      </div>
    ),
    meta: { skeletonWidth: "w-40" },
  },
  {
    id: "is_active",
    header: "Status",
    cell: ({ row }) => <SectorActiveToggle sector={row.original} />,
  },
  {
    id: "updated_at",
    header: "Last changed",
    cell: ({ row }) => <LastChanged updatedAt={row.original.updated_at} updatedBy={row.original.updated_by} />,
    meta: { className: "hidden lg:table-cell" },
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => <SectorRowActions sector={row.original} />,
    meta: { className: "w-12" },
  },
]
