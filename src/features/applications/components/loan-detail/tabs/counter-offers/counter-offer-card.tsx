"use client"

import { MailCheck, Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { ToneBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { useDeleteCounterOffer } from "@/features/api/loans/delete-counter-offer"
import type { CounterOffer } from "@/features/api/types/loans/counter-offers.types"
import { formatDateTime } from "@/lib/format/date"
import { nameOf, titleCase } from "../../format"
import { COUNTER_OFFER_TONE, nairaText } from "./counter-offer-rules"

/** "Adaeze Nwosu", or a fallback when the API doesn't say who. */
function personName(person: CounterOffer["created_by"]) {
  return person ? titleCase(nameOf(person)) : "Someone"
}

/** Where the offer stands with the applicant, in a line. */
function progressLine(offer: CounterOffer) {
  if (offer.responded_at) return `${offer.status_label} by the applicant on ${formatDateTime(offer.responded_at)}`
  if (offer.sent_at) {
    return `Sent with the final approval by ${personName(offer.sent_by)} on ${formatDateTime(offer.sent_at)}, awaiting an answer`
  }
  if (offer.status === "CANCELLED") return "Replaced by a later counter offer"
  return "Not sent yet. The latest pending offer goes to the applicant with the final approval."
}

/** Deletes a pending counter offer, after a confirm. */
function DeleteButton({ loanId, offer }: { loanId: string; offer: CounterOffer }) {
  const { mutateAsync: remove } = useDeleteCounterOffer()
  return (
    <ConfirmDialog
      title="Delete this counter offer?"
      description="It hasn't been sent to the applicant yet."
      confirmLabel="Delete"
      tone="destructive"
      onConfirm={async () => {
        await remove({ loanId, offerId: offer.id })
        toast.success("Counter offer deleted")
      }}
      trigger={
        <Button size="sm" variant="outline" className="text-destructive hover:text-destructive">
          <Trash2 aria-hidden /> Delete
        </Button>
      }
    />
  )
}

/** One counter offer: its terms, where it stands with the applicant, who made it, and what can be done with it. */
export function CounterOfferCard({
  loanId,
  offer,
  canDelete,
  onChangeTerms,
}: {
  loanId: string
  offer: CounterOffer
  /** The credit analyst, MCC or BCC at their stage. Also lets them change its terms. */
  canDelete: boolean
  /** Opens the form with this offer's terms. */
  onChangeTerms?: () => void
}) {
  // Only a pending offer not sent yet can be deleted (the API keeps sent ones as history).
  const isOpen = offer.status === "PENDING" && !offer.sent
  return (
    <li className="space-y-3 px-6 py-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-xl font-semibold tracking-tight">{nairaText(offer.amount)}</div>
          <div className="text-sm text-muted-foreground">
            over {offer.tenor_months} months at {Number(offer.interest_rate).toFixed(2)}% flat ·{" "}
            <span className="font-medium text-foreground">{nairaText(offer.monthly_repayment)}</span> a month
          </div>
        </div>
        <ToneBadge tone={COUNTER_OFFER_TONE[offer.status]}>{offer.status_label}</ToneBadge>
      </div>
      {offer.comment && (
        <p className="rounded-lg bg-muted/60 px-3.5 py-2.5 text-sm whitespace-pre-line">{offer.comment}</p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            {offer.sent && <MailCheck className="size-3.5" aria-hidden />}
            {progressLine(offer)}
          </div>
          <div>
            Made by {personName(offer.created_by)} on {formatDateTime(offer.created_at)}
          </div>
        </div>
        {isOpen && canDelete && (
          <div className="flex gap-2">
            <DeleteButton loanId={loanId} offer={offer} />
            {onChangeTerms && (
              <Button size="sm" variant="outline" onClick={onChangeTerms}>
                <Pencil aria-hidden /> Change terms
              </Button>
            )}
          </div>
        )}
      </div>
    </li>
  )
}
