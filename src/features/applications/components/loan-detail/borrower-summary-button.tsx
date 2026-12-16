"use client"

import { FileDown, Loader2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { borrowerSummary } from "../../utils/borrower-summary"
import { downloadBorrowerSummaryPdf } from "../../utils/borrower-summary-pdf"

/** Downloads a PDF summary of the borrower and the loan, named after the application's reference. */
export function BorrowerSummaryButton({ loan }: { loan: LoanDetail }) {
  const [isBuilding, setIsBuilding] = useState(false)

  const download = async () => {
    setIsBuilding(true)
    try {
      await downloadBorrowerSummaryPdf(borrowerSummary(loan), new Date())
      toast.success("Borrower summary downloaded", { description: `${loan.reference}-borrower-summary.pdf` })
    } catch {
      toast.error("Couldn't build the borrower summary. Try again.")
    } finally {
      setIsBuilding(false)
    }
  }

  return (
    <Button type="button" variant="outline" size="sm" onClick={() => void download()} disabled={isBuilding}>
      {isBuilding ? <Loader2 className="animate-spin" aria-hidden /> : <FileDown aria-hidden />}
      Download borrower summary
    </Button>
  )
}
