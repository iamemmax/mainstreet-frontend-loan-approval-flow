"use client"

import { Play, RotateCw } from "lucide-react"
import { toast } from "sonner"
import { usePinConfirm } from "@/components/shared/pin-confirm"
import { Button } from "@/components/ui/button"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { useRunLoanVerification } from "../../../../hooks/use-run-loan-verification"
import type { PendingCheck } from "./identity-checks"

/** One check to run on its own: an identity check for one person, or one of the stand-in's checks by kind. */
export type SingleCheck = { label: string; identity: PendingCheck } | { label: string; standInKind: string }

/** Runs a single check after the credit manager confirms with their PIN. */
export function useRunOneCheck(loan: LoanDetail) {
  const pin = usePinConfirm()
  const runVerification = useRunLoanVerification(loan)
  return (check: SingleCheck) =>
    pin.confirm({
      title: `Run the ${check.label} check`,
      icon: Play,
      description: "The request goes to the provider in your name. Bureau enquiries are billed to the Bank.",
      facts: [{ label: "Application", value: <span className="font-mono">{loan.reference}</span> }],
      confirmLabel: "Run check",
      run: async (code) => {
        if ("identity" in check) await runVerification(code, [check.identity], [])
        else await runVerification(code, [], [check.standInKind])
        toast.success(`${check.label} check done`)
      },
    })
}

/** The small button on a check: "Run check", or "Run again" after a failure. */
export function RunOneButton({ hasFailed, onRun }: { hasFailed: boolean; onRun: () => void }) {
  const Icon = hasFailed ? RotateCw : Play
  return (
    <Button type="button" variant="outline" size="sm" className="h-7 gap-1.5 px-2.5 text-xs" onClick={onRun}>
      <Icon className="size-3.5" aria-hidden />
      {hasFailed ? "Run again" : "Run check"}
    </Button>
  )
}
