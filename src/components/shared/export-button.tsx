"use client"

import { Download, Loader2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { getApiErrorDetails } from "@/lib/api/errors"
import { pluralize } from "@/lib/format/money"

/**
 * Downloads a table as a CSV. `onExport` fetches and saves the rows and returns how many it saved; `noun` names them
 * in the toast ("application" → "Exported 48 applications").
 */
export function ExportButton({
  onExport,
  noun,
  label = "Export",
}: {
  onExport: () => Promise<number>
  noun: string
  label?: string
}) {
  const [isExporting, setIsExporting] = useState(false)

  const run = async () => {
    setIsExporting(true)
    try {
      const count = await onExport()
      if (count === 0) toast.info(`No ${noun}s to export`)
      else toast.success(`Exported ${pluralize(count, noun)}`)
    } catch (error) {
      toast.error("Couldn't export", { description: getApiErrorDetails(error).message })
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <Button type="button" variant="outline" size="sm" onClick={() => void run()} disabled={isExporting}>
      {isExporting ? <Loader2 className="animate-spin" aria-hidden /> : <Download aria-hidden />}
      {isExporting ? "Exporting…" : label}
    </Button>
  )
}
