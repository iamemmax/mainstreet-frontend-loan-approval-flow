"use client"

import type { ColumnDef } from "@tanstack/react-table"
import { toast } from "sonner"
import { usePatchBranch } from "@/features/api/branches/patch-branch"
import type { Branch } from "@/features/api/types/branches/branches.types"
import { ActiveToggle } from "../active-toggle"
import { LastChanged } from "../last-changed"
import { BranchRowActions } from "./branch-row-actions"

/** Switches a branch on or off for new applications and staff. */
function BranchActiveToggle({ branch }: { branch: Branch }) {
  const { mutate: patchBranch, isPending } = usePatchBranch()
  const onChange = (is_active: boolean) =>
    patchBranch(
      { id: branch.id, patch: { is_active } },
      { onSuccess: () => toast.success(`${branch.name} ${is_active ? "switched on" : "switched off"}`) },
    )
  return <ActiveToggle name={branch.name} isActive={branch.is_active} isPending={isPending} onChange={onChange} />
}

export const branchColumns: ColumnDef<Branch>[] = [
  {
    id: "name",
    header: "Branch",
    cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
    meta: { skeletonWidth: "w-32" },
  },
  {
    id: "region",
    header: "Region",
    cell: ({ row }) =>
      row.original.region ? (
        <span className="whitespace-nowrap">{row.original.region.name}</span>
      ) : (
        <span className="text-muted-foreground">None</span>
      ),
  },
  {
    id: "address",
    header: "Address",
    cell: ({ row }) => row.original.address || <span className="text-muted-foreground">None</span>,
    meta: { className: "hidden md:table-cell" },
  },
  {
    id: "is_active",
    header: "Status",
    cell: ({ row }) => <BranchActiveToggle branch={row.original} />,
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
    cell: ({ row }) => <BranchRowActions branch={row.original} />,
    meta: { className: "w-12" },
  },
]
