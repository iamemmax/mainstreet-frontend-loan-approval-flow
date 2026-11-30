"use client"

import { HandCoins, Info } from "lucide-react"
import { useState } from "react"
import { EmptyState, ErrorState } from "@/components/shared/empty-state"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useCounterOffers } from "@/features/api/loans/list-counter-offers"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { useLoanAccess } from "../../../hooks/use-loan-access"
import { Section } from "../../detail/ui"
import { AcceptedLock } from "./counter-offers/accepted-lock"
import { CounterOfferCard } from "./counter-offers/counter-offer-card"
import { CounterOfferForm } from "./counter-offers/counter-offer-form"
import { counterOfferHold } from "./counter-offers/counter-offer-rules"

/**
 * Counter offers: different terms for the applicant. The credit analyst (at assessment) or head of credit (at
 * offer) makes them, the head of credit sends them, and the applicant answers by email.
 */
export function CounterOffersTab({ loan }: { loan: LoanDetail }) {
  const access = useLoanAccess(loan)
  // The pending offer whose terms are being changed, if any.
  const [changingId, setChangingId] = useState<string | null>(null)
  const { data: offers, error, isPending, refetch } = useCounterOffers(loan.id)

  if (error) {
    return (
      <Card>
        <ErrorState error={error} onRetry={() => void refetch()} title="Couldn't load the counter offers" />
      </Card>
    )
  }
  if (isPending) return <Skeleton className="h-72 w-full rounded-2xl" />

  const hold = loan.stage === "OFFER" ? counterOfferHold(offers) : null
  const hasPending = offers.some((offer) => offer.status === "PENDING")
  // The list is newest first: once the latest is accepted, the terms are agreed.
  const accepted = offers[0]?.status === "ACCEPTED" ? offers[0] : null
  const changing = offers.find((offer) => offer.id === changingId && offer.status === "PENDING") ?? null
  // With an offer pending, its card carries the actions; the form opens only to change it.
  const showForm = access.canCounterOffer && !accepted && (!hasPending || changing !== null)

  return (
    <div className="space-y-5">
      {hold && (
        <p className="flex gap-2.5 rounded-xl border border-warning/30 bg-warning/[0.06] px-4 py-3 text-sm">
          <Info className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
          {hold}
        </p>
      )}
      {access.canCounterOffer && accepted && (
        <AcceptedLock offer={accepted}>
          <CounterOfferForm loan={loan} replacesPending={false} />
        </AcceptedLock>
      )}
      {showForm && (
        // Keyed by the offer, so switching which offer is changed starts the form from its terms.
        <CounterOfferForm
          key={changing?.id ?? "new"}
          loan={loan}
          replacesPending={hasPending}
          changing={changing}
          onDone={() => setChangingId(null)}
        />
      )}
      <Section
        title="Counter offers"
        description={offers.length ? "Newest first" : undefined}
        flush={offers.length > 0}
      >
        {offers.length === 0 ? (
          <EmptyState
            size="sm"
            icon={<HandCoins aria-hidden />}
            title="No counter offers"
            description="The applicant gets the terms they applied for unless a counter offer is made and accepted."
          />
        ) : (
          <ul className="divide-y">
            {offers.map((offer) => (
              <CounterOfferCard
                key={offer.id}
                loanId={loan.id}
                offer={offer}
                canDelete={access.canCounterOffer}
                canSend={access.canSendCounterOffer}
                onChangeTerms={offer.id === changingId ? undefined : () => setChangingId(offer.id)}
              />
            ))}
          </ul>
        )}
      </Section>
    </div>
  )
}
