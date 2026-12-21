"use client"

import { useState, type RefObject } from "react"
import { FileDown, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { downloadLetterPdf } from "../utils/letter-pdf"

/** Downloads the letter in `letterRef` as an A4 PDF named `fileName`. */
export function ExportPdfButton({
  letterRef,
  fileName,
  variant = "default",
}: {
  letterRef: RefObject<HTMLDivElement | null>
  fileName: string
  variant?: "default" | "outline"
}) {
  const [isExporting, setIsExporting] = useState(false)

  const exportPdf = async () => {
    const letter = letterRef.current?.querySelector("article")
    if (!letter) return
    setIsExporting(true)
    try {
      await downloadLetterPdf(letter, fileName)
      toast.success("Offer letter exported", { description: fileName })
    } catch {
      toast.error("Couldn't export the offer letter. Try again.")
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <Button type="button" variant={variant} onClick={() => void exportPdf()} disabled={isExporting}>
      {isExporting ? <Loader2 className="animate-spin" aria-hidden /> : <FileDown aria-hidden />}
      {isExporting ? "Exporting…" : "Export PDF"}
    </Button>
  )
}
