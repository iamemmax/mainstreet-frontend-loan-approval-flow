"use client"

import type { ColumnDef } from "@tanstack/react-table"
import type { Region } from "@/features/api/types/regions/regions.types"
import { pluralize } from "@/lib/format/money"
import { LastChanged } from "../last-changed"
import { fullName } from "../users/user-name"
import { RegionRowActions } from "./region-row-actions"

export const regionColumns: ColumnDef<Region>[] = [
  {
    id: "name",
    header: "Region",
    cell: ({ row: { original: region } }) => (
      <div className="min-w-0">
        <div className="font-medium">{region.name}</div>
        {region.description && <div className="truncate text-xs text-muted-foreground">{region.description}</div>}
      </div>
    ),
    meta: { skeletonWidth: "w-32" },
  },
  {
    id: "code",
    header: "Code",
    cell: ({ row }) => <span className="font-mono text-xs">{row.original.code}</span>,
  },
  {
    id: "head_retail",
    header: "Branch supervisor",
    cell: ({ row: { original: region } }) =>
      region.head_retail ? (
        <span className="whitespace-nowrap">{fullName(region.head_retail)}</span>
      ) : (
        <span className="text-muted-foreground">Not set</span>
      ),
  },
  {
    id: "branch_count",
    header: "Branches",
    cell: ({ row }) => (
      <span className="whitespace-nowrap">{pluralize(row.original.branch_count, "branch", "branches")}</span>
    ),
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
    cell: ({ row }) => <RegionRowActions region={row.original} />,
    meta: { className: "w-12" },
  },
]
