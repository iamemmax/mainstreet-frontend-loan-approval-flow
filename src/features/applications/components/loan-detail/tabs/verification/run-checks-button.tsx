"use client"

import { Play } from "lucide-react"
import { toast } from "sonner"
import { usePinConfirm } from "@/components/shared/pin-confirm"
import { Button } from "@/components/ui/button"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { pluralize } from "@/lib/format/money"
import { useRunLoanVerification } from "../../../../hooks/use-run-loan-verification"
import type { PendingCheck } from "./identity-checks"

/**
 * Runs the outstanding checks, identity checks with the identity service included, after the credit manager confirms
 * with their PIN, since bureau enquiries are billed to the Bank. Shown only to whoever may run them.
 */
export function RunChecksButton({
  loan,
  outstanding,
  identityChecks,
}: {
  loan: LoanDetail
  outstanding: number
  /** The identity checks to run with the API. */
  identityChecks: PendingCheck[]
}) {
  const pin = usePinConfirm()
  const runVerification = useRunLoanVerification(loan)
  // Everyone's checks run together, the guarantors' and next of kin's included.
  const label = "Run all checks"
  return (
    <Button
      className="shrink-0"
      onClick={() =>
        pin.confirm({
          title: "Run all outstanding checks",
          icon: Play,
          description:
            "Identity, bureau and screening requests go to the providers in your name. Bureau enquiries are billed to the Bank.",
          facts: [
            { label: "Application", value: <span className="font-mono">{loan.reference}</span> },
            { label: "Checks", value: `${pluralize(outstanding, "check")} to run, everyone's included` },
          ],
          confirmLabel: "Run checks",
          run: async (code) => {
            await runVerification(code, identityChecks)
            toast.success("Checks complete")
          },
        })
      }
    >
      <Play aria-hidden /> {label}
    </Button>
  )
}
