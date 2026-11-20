"use client"

import { useState } from "react"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import type { WorkType } from "@/features/api/types/work-types/work-types.types"
import { useDeleteWorkType } from "@/features/api/work-types/delete-work-type"
import { useWorkTypeActivity } from "@/features/api/work-types/work-type-activity"
import { RecordActivitySheet } from "../activity/record-activity-sheet"
import { RecordRowMenu } from "../record-row-menu"
import { WorkTypeFormDialog } from "./work-type-form-dialog"

type OpenPanel = "edit" | "history" | "delete" | null

/** The ⋯ menu on a type-of-work row: edit, see its history, delete. */
export function WorkTypeRowActions({ workType }: { workType: WorkType }) {
  const [panel, setPanel] = useState<OpenPanel>(null)
  const { mutateAsync: deleteWorkType } = useDeleteWorkType()
  const activity = useWorkTypeActivity(workType.id, { enabled: panel === "history" })
  const closeUnless = (next: boolean) => {
    if (!next) setPanel(null)
  }

  return (
    <>
      <RecordRowMenu
        name={workType.name}
        onEdit={() => setPanel("edit")}
        onHistory={() => setPanel("history")}
        onDelete={() => setPanel("delete")}
      />
      <WorkTypeFormDialog workType={workType} open={panel === "edit"} onOpenChange={closeUnless} />
      <RecordActivitySheet
        title={`${workType.name} history`}
        description={`Every change to this type of work in ${workType.sector.name}, newest first.`}
        activity={activity}
        open={panel === "history"}
        onOpenChange={closeUnless}
      />
      <ConfirmDialog
        open={panel === "delete"}
        onOpenChange={closeUnless}
        tone="destructive"
        title={`Delete ${workType.name}?`}
        description="It disappears from every list and can't be chosen on new applications. Its history is kept."
        confirmText={workType.name}
        confirmLabel="Delete type of work"
        onConfirm={async () => {
          await deleteWorkType(workType.id)
          toast.success(`${workType.name} deleted`)
        }}
      />
    </>
  )
}
