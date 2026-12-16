"use client"

import { HandCoins } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { useCounterOffers } from "@/features/api/loans/list-counter-offers"
import type { CounterOffer } from "@/features/api/types/loans/counter-offers.types"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { useLoanAccess } from "../../../../hooks/use-loan-access"
import { amountOf } from "../../../../utils/credit-analysis"
import { CounterOfferForm } from "../counter-offers/counter-offer-form"
import { nairaText } from "../counter-offers/counter-offer-rules"

/** The appraisal's recommended terms, as typed on the sheet. */
export interface RecommendedTerms {
  amount: string
  interest_rate: string
  tenor_months: string
}

/**
 * True when the recommendation needs a counter offer: it's a different amount from the one applied for, and the latest
 * offer (newest first) hasn't been accepted or already offers that amount.
 */
function needsCounterOffer(loan: LoanDetail, recommended: number, offers: CounterOffer[]): boolean {
  if (recommended <= 0 || recommended === Number(loan.amount)) return false
  const latest = offers[0]
  if (latest?.status === "ACCEPTED") return false
  return !(latest?.status === "PENDING" && Number(latest.amount) === recommended)
}

/**
 * Shown on the appraisal when the analyst recommends a different amount from the one applied for: a button that opens
 * the counter-offer form with the recommended terms filled in.
 */
export function CounterOfferPrompt({ loan, terms }: { loan: LoanDetail; terms: RecommendedTerms }) {
  const { canCounterOffer, canAssess } = useLoanAccess(loan)
  const [isOpen, setIsOpen] = useState(false)
  // Only the analyst writes the recommendation; MCC and BCC make their counter offers on the Counter offers tab.
  const isAnalyst = canCounterOffer && canAssess
  const { data: offers } = useCounterOffers(loan.id, { enabled: isAnalyst })
  const recommended = amountOf(terms.amount)

  if (!isAnalyst || !offers) return null
  if (!isOpen && !needsCounterOffer(loan, recommended, offers)) return null

  const hasPending = offers.some((offer) => offer.status === "PENDING")
  const suggested = {
    amount: String(Math.round(recommended)),
    tenor_months: terms.tenor_months || String(loan.tenor_months),
    interest_rate: terms.interest_rate || Number(loan.interest_rate).toFixed(2),
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary/[0.04] px-4 py-3">
      <p className="text-sm">
        You&apos;re recommending <span className="font-semibold">{nairaText(String(recommended))}</span>, not the{" "}
        {nairaText(loan.amount)} applied for. Offer the applicant these terms.
      </p>
      <Button type="button" onClick={() => setIsOpen(true)}>
        <HandCoins aria-hidden /> Make a counter offer
      </Button>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto border-0 bg-transparent p-0 shadow-none sm:max-w-3xl">
          <DialogTitle className="sr-only">Make a counter offer</DialogTitle>
          {/* The dialog sits inside the appraisal's form in React's tree: keep this form's submit from saving the appraisal. */}
          <div className="@container" onSubmit={(event) => event.stopPropagation()}>
            {isOpen && (
              <CounterOfferForm
                loan={loan}
                replacesPending={hasPending}
                suggested={suggested}
                onDone={() => setIsOpen(false)}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
