"use client"

import { FileDown } from "lucide-react"
import { useContext } from "react"
import { useFormContext, useWatch } from "react-hook-form"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { useLoanCreditReport } from "@/features/api/loans/loan-credit-report"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { pluralize } from "@/lib/format/money"
import { EditableContext } from "./fields"
import { internalHistoryFromReport } from "./form-values"
import type { AppraisalFormValues } from "./schema"

/**
 * Fills the Mainstreet history table with the bank's own loans from the credit report, offered only while that table
 * is empty so nothing typed is lost. Other lenders' loans are entered by hand.
 */
export function FillFromReport({ loan }: { loan: LoanDetail }) {
  const isEditable = useContext(EditableContext)
  const { data: report } = useLoanCreditReport(loan)
  const { control, setValue } = useFormContext<AppraisalFormValues>()
  const internal = useWatch({ control, name: "internal_borrowings" })
  if (!isEditable || !report || (internal?.length ?? 0) > 0) return null
  const rows = internalHistoryFromReport(report)
  if (rows.length === 0) return null

  const fill = () => {
    setValue("internal_borrowings", rows, { shouldDirty: true })
    toast.success(`Filled ${pluralize(rows.length, "Mainstreet loan")} from the credit report`)
  }
  return (
    <Button type="button" variant="outline" size="sm" onClick={fill}>
      <FileDown aria-hidden /> Fill from credit report
    </Button>
  )
}
