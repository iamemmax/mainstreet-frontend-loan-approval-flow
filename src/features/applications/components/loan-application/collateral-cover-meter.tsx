"use client"

import { CircleCheck, TriangleAlert } from "lucide-react"
import { useFormContext, useWatch } from "react-hook-form"
import { MoneyText } from "@/components/shared/money-text"
import { formatPercent, nairaToKobo } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import { collateralCover } from "../../utils/collateral-cover"
import type { LoanApplicationFormValues } from "./schema"

/**
 * How much of the loan the collateral covers so far, by forced-sale value (the estimate when none is given). One item
 * is enough once it covers the loan; until then it says how much is missing.
 */
export function CollateralCoverMeter() {
  const { control } = useFormContext<LoanApplicationFormValues>()
  const collaterals = useWatch({ control, name: "collaterals" })
  const amount = useWatch({ control, name: "loan.amount" })
  const cover = collateralCover(collaterals ?? [], amount ?? "")
  if (cover.loan === 0) return null
  const share = cover.covered / cover.loan
  const Icon = cover.isCovered ? CircleCheck : TriangleAlert

  return (
    <div
      className={cn(
        "space-y-3 rounded-2xl border p-4",
        cover.isCovered ? "border-success/30 bg-success/[0.05]" : "border-warning/40 bg-warning/[0.06]",
      )}
    >
      <div className="flex items-start gap-2.5">
        <Icon className={cn("mt-0.5 size-4 shrink-0", cover.isCovered ? "text-success" : "text-warning")} aria-hidden />
        <div className="min-w-0 text-sm">
          <p className="font-medium">
            {cover.isCovered ? "The loan is covered" : "The collateral doesn't cover the loan yet"}
          </p>
          <p className="text-muted-foreground">
            {cover.isCovered ? (
              "No more collateral is needed, though you can add more."
            ) : (
              <>
                <MoneyText value={nairaToKobo(cover.shortfall)} className="font-medium text-foreground" /> short. Add
                another item to cover the rest.
              </>
            )}
          </p>
        </div>
        <span className="ml-auto text-sm font-semibold tabular-nums">{formatPercent(share, 0)}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
        <div
          className={cn("h-full rounded-full transition-[width]", cover.isCovered ? "bg-success" : "bg-warning")}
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
