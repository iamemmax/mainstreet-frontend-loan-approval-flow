"use client"

import { useState } from "react"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { useBranchActivity } from "@/features/api/branches/branch-activity"
import { useDeleteBranch } from "@/features/api/branches/delete-branch"
import type { Branch } from "@/features/api/types/branches/branches.types"
import { RecordActivitySheet } from "../activity/record-activity-sheet"
import { RecordRowMenu } from "../record-row-menu"
import { BranchFormDialog } from "./branch-form-dialog"

type OpenPanel = "edit" | "history" | "delete" | null

/** The ⋯ menu on a branch row: edit, see its history, delete. */
export function BranchRowActions({ branch }: { branch: Branch }) {
  const [panel, setPanel] = useState<OpenPanel>(null)
  const { mutateAsync: deleteBranch } = useDeleteBranch()
  const activity = useBranchActivity(branch.id, { enabled: panel === "history" })
  const closeUnless = (next: boolean) => {
    if (!next) setPanel(null)
  }

  return (
    <>
      <RecordRowMenu
        name={branch.name}
        onEdit={() => setPanel("edit")}
        onHistory={() => setPanel("history")}
        onDelete={() => setPanel("delete")}
      />
      <BranchFormDialog branch={branch} open={panel === "edit"} onOpenChange={closeUnless} />
      <RecordActivitySheet
        title={`${branch.name} history`}
        description="Every change to this branch, newest first."
        activity={activity}
        open={panel === "history"}
        onOpenChange={closeUnless}
      />
      <ConfirmDialog
        open={panel === "delete"}
        onOpenChange={closeUnless}
        tone="destructive"
        title={`Delete ${branch.name}?`}
        description="It disappears from every list. A branch that staff still work from can't be deleted: switch it off instead."
        confirmText={branch.name}
        confirmLabel="Delete branch"
        onConfirm={async () => {
          await deleteBranch(branch.id)
          toast.success(`${branch.name} deleted`)
        }}
      />
    </>
  )
}
