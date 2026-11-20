"use client"

import { useState } from "react"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { useDeleteSector } from "@/features/api/sectors/delete-sector"
import { useSectorActivity } from "@/features/api/sectors/sector-activity"
import type { Sector } from "@/features/api/types/sectors/sectors.types"
import { RecordActivitySheet } from "../activity/record-activity-sheet"
import { RecordRowMenu } from "../record-row-menu"
import { SectorFormDialog } from "./sector-form-dialog"

type OpenPanel = "edit" | "history" | "delete" | null

/** The ⋯ menu on a sector row: edit, see its history, delete. */
export function SectorRowActions({ sector }: { sector: Sector }) {
  const [panel, setPanel] = useState<OpenPanel>(null)
  const { mutateAsync: deleteSector } = useDeleteSector()
  const activity = useSectorActivity(sector.id, { enabled: panel === "history" })
  const closeUnless = (next: boolean) => {
    if (!next) setPanel(null)
  }

  return (
    <>
      <RecordRowMenu
        name={sector.name}
        onEdit={() => setPanel("edit")}
        onHistory={() => setPanel("history")}
        onDelete={() => setPanel("delete")}
      />
      <SectorFormDialog sector={sector} open={panel === "edit"} onOpenChange={closeUnless} />
      <RecordActivitySheet
        title={`${sector.name} history`}
        description="Every change to this sector, newest first."
        activity={activity}
        open={panel === "history"}
        onOpenChange={closeUnless}
      />
      <ConfirmDialog
        open={panel === "delete"}
        onOpenChange={closeUnless}
        tone="destructive"
        title={`Delete ${sector.name}?`}
        description="It disappears from every list. A sector that still has types of work can't be deleted: delete or move those first."
        confirmText={sector.name}
        confirmLabel="Delete sector"
        onConfirm={async () => {
          await deleteSector(sector.id)
          toast.success(`${sector.name} deleted`)
        }}
      />
    </>
  )
}
