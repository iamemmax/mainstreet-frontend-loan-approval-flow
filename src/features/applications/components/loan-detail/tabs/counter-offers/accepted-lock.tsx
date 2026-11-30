import { CircleCheck } from "lucide-react"
import type { ReactNode } from "react"
import type { CounterOffer } from "@/features/api/types/loans/counter-offers.types"
import { nairaText } from "./counter-offer-rules"

/**
 * Covers the counter-offer form once the applicant has accepted an offer: the form stays visible but blurred and
 * can't be used, with what was accepted on top. Another counter offer would replace terms already agreed.
 */
export function AcceptedLock({ offer, children }: { offer: CounterOffer; children: ReactNode }) {
  return (
    <div className="relative">
      {/* `inert` keeps the blurred form out of reach of the keyboard and screen readers too. */}
      <div inert className="pointer-events-none blur-[3px] select-none" aria-hidden>
        {children}
      </div>
      <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-background/40 p-4">
        <div className="flex max-w-md items-start gap-3 rounded-xl border bg-card px-4 py-3.5 shadow-md">
          <CircleCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
          <div>
            <p className="text-sm font-semibold">The applicant accepted the counter offer</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {nairaText(offer.amount)} over {offer.tenor_months} months at {Number(offer.interest_rate).toFixed(2)}%
              flat. No new counter offer is needed.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
