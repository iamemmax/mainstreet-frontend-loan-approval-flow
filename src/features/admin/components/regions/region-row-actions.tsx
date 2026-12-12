"use client"

import { useState } from "react"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { useDeleteRegion } from "@/features/api/regions/delete-region"
import { useRegionActivity } from "@/features/api/regions/region-activity"
import type { Region } from "@/features/api/types/regions/regions.types"
import { RecordActivitySheet } from "../activity/record-activity-sheet"
import { RecordRowMenu } from "../record-row-menu"
import { RegionFormDialog } from "./region-form-dialog"

type OpenPanel = "edit" | "history" | "delete" | null

/** The ⋯ menu on a region row: edit, see its history, delete. */
export function RegionRowActions({ region }: { region: Region }) {
  const [panel, setPanel] = useState<OpenPanel>(null)
  const { mutateAsync: deleteRegion } = useDeleteRegion()
  const activity = useRegionActivity(region.id, { enabled: panel === "history" })
  const closeUnless = (next: boolean) => {
    if (!next) setPanel(null)
  }

  return (
    <>
      <RecordRowMenu
        name={region.name}
        onEdit={() => setPanel("edit")}
        onHistory={() => setPanel("history")}
        onDelete={() => setPanel("delete")}
      />
      <RegionFormDialog region={region} open={panel === "edit"} onOpenChange={closeUnless} />
      <RecordActivitySheet
        title={`${region.name} history`}
        description="Every change to this region, newest first."
        activity={activity}
        open={panel === "history"}
        onOpenChange={closeUnless}
      />
      <ConfirmDialog
        open={panel === "delete"}
        onOpenChange={closeUnless}
        tone="destructive"
        title={`Delete ${region.name}?`}
        description="It disappears from every list. A region that still has branches can't be deleted: move them first."
        confirmText={region.name}
        confirmLabel="Delete region"
        onConfirm={async () => {
          await deleteRegion(region.id)
          toast.success(`${region.name} deleted`)
        }}
      />
    </>
  )
}
