"use client"

import { useFormContext, useWatch } from "react-hook-form"
import { MoneyText } from "@/components/shared/money-text"
import { formatPercent, nairaToKobo } from "@/lib/format/money"
import { collateralCover } from "../../utils/collateral-cover"
import type { LoanApplicationFormValues } from "./schema"

/**
 * The collateral's total forced-sale value (the estimate when none is given) beside the loan, for information only:
 * any value is accepted, and the analyst weighs the cover at assessment.
 */
export function CollateralCoverMeter() {
  const { control } = useFormContext<LoanApplicationFormValues>()
  const collaterals = useWatch({ control, name: "collaterals" })
  const amount = useWatch({ control, name: "loan.amount" })
  const cover = collateralCover(collaterals ?? [], amount ?? "")
  if (cover.loan === 0 || cover.covered === 0) return null
  const share = cover.covered / cover.loan

  return (
    <div className="space-y-3 rounded-2xl border bg-card p-4">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <p className="font-medium">Collateral value</p>
        <span className="text-muted-foreground">
          <span className="font-semibold text-foreground tabular-nums">{formatPercent(share, 0)}</span> of the loan
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
        <div
          className="h-full rounded-full bg-primary transition-[width]"
          style={{ width: `${Math.min(share, 1) * 100}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>
          Forced-sale value <MoneyText value={nairaToKobo(cover.covered)} className="font-medium text-foreground" />
        </span>
        <span>
          Loan <MoneyText value={nairaToKobo(cover.loan)} className="font-medium text-foreground" />
        </span>
      </div>
    </div>
  )
}
