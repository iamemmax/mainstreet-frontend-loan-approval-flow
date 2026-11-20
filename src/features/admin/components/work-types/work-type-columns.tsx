"use client"

import type { ColumnDef } from "@tanstack/react-table"
import { toast } from "sonner"
import type { WorkType } from "@/features/api/types/work-types/work-types.types"
import { usePatchWorkType } from "@/features/api/work-types/patch-work-type"
import { ActiveToggle } from "../active-toggle"
import { LastChanged } from "../last-changed"
import { WorkTypeRowActions } from "./work-type-row-actions"

/** Switches a type of work on or off for new applications. */
function WorkTypeActiveToggle({ workType }: { workType: WorkType }) {
  const { mutate: patchWorkType, isPending } = usePatchWorkType()
  const onChange = (is_active: boolean) =>
    patchWorkType(
      { id: workType.id, patch: { is_active } },
      { onSuccess: () => toast.success(`${workType.name} ${is_active ? "switched on" : "switched off"}`) },
    )
  return <ActiveToggle name={workType.name} isActive={workType.is_active} isPending={isPending} onChange={onChange} />
}

export const workTypeColumns: ColumnDef<WorkType>[] = [
  {
    id: "name",
    header: "Type of work",
    cell: ({ row: { original: workType } }) => (
      <div className="min-w-0 max-w-md">
        <div className="font-medium">{workType.name}</div>
        {workType.description && <div className="truncate text-xs text-muted-foreground">{workType.description}</div>}
      </div>
    ),
    meta: { skeletonWidth: "w-40" },
  },
  {
    id: "sector",
    header: "Sector",
    cell: ({ row }) => <span className="whitespace-nowrap">{row.original.sector.name}</span>,
  },
  {
    id: "is_active",
    header: "Status",
    cell: ({ row }) => <WorkTypeActiveToggle workType={row.original} />,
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
    cell: ({ row }) => <WorkTypeRowActions workType={row.original} />,
    meta: { className: "w-12" },
  },
]
