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
 * Runs the outstanding identity checks with the identity service after the branch manager or team lead confirms with
 * their PIN. Shown only to whoever may run them.
 */
export function RunChecksButton({
  loan,
  identityChecks,
}: {
  loan: LoanDetail
  /** The identity checks to run with the API. */
  identityChecks: PendingCheck[]
}) {
  const pin = usePinConfirm()
  const runVerification = useRunLoanVerification(loan)
  // Everyone's checks run together, the guarantors' included.
  const label = "Run all checks"
  return (
    <Button
      className="shrink-0"
      onClick={() =>
        pin.confirm({
          title: "Run all outstanding checks",
          icon: Play,
          description:
            "Each BVN, NIN, CAC and driver's licence on the application goes to the identity service in your name.",
          facts: [
            { label: "Application", value: <span className="font-mono">{loan.reference}</span> },
            { label: "Checks", value: `${pluralize(identityChecks.length, "check")} to run, everyone's included` },
          ],
          confirmLabel: "Run checks",
          run: async () => {
            await runVerification(identityChecks)
            toast.success("Checks complete")
          },
        })
      }
    >
      <Play aria-hidden /> {label}
    </Button>
  )
}
