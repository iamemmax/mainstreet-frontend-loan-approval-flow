"use client"

import { Check, CircleCheck, CircleX, MailOpen, ShieldCheck, X } from "lucide-react"
import { useState } from "react"
import { BrandMark } from "@/components/shell/app-sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAnswerCounterOffer } from "@/features/api/loans/answer-counter-offer"
import type { CounterOfferAnswer } from "@/features/api/types/loans/counter-offers.types"
import { errorMessage, getApiErrorDetails } from "@/lib/api/errors"
import { BRAND } from "@/lib/brand"
import { formatDateTime } from "@/lib/format/date"
import { formatNaira, nairaToKobo } from "@/lib/format/money"
import type { LinkedAnswer } from "../utils/linked-loan-id"
import { AnswerPinDialog } from "./answer-pin-dialog"

/** What each refusal from the API means for the applicant. */
const ERROR_BY_STATUS: Record<number, string> = {
  400: "That PIN isn't right. Check the email and try again. After 5 wrong PINs the offer locks until we send a new one.",
  404: "There's no counter offer waiting for an answer on this loan. It may have been answered already, or replaced by a newer one.",
  429: "Too many tries. Please wait an hour, then try again.",
}

/** The applicant-facing message for a failed answer. */
function failureMessage(error: unknown) {
  return ERROR_BY_STATUS[getApiErrorDetails(error).status] ?? errorMessage(error)
}

/** The answer, once it's in: what they accepted or declined, and when. */
function AnswerResult({ result }: { result: CounterOfferAnswer }) {
  const accepted = result.status === "ACCEPTED"
  const Icon = accepted ? CircleCheck : CircleX
  return (
    <Card>
      <CardContent className="space-y-4 py-2 text-center">
        <Icon className={accepted ? "mx-auto size-12 text-success" : "mx-auto size-12 text-muted-foreground"} />
        <div className="space-y-1">
          <h1 className="text-xl font-semibold">{accepted ? "Offer accepted" : "Offer declined"}</h1>
          <p className="text-sm text-muted-foreground">
            {formatNaira(nairaToKobo(Number(result.amount)))} over {result.tenor_months} months at{" "}
            {Number(result.interest_rate).toFixed(2)}% flat a month.
          </p>
        </div>
        <p className="text-sm">
          {accepted
            ? "Thank you. Your relationship officer will be in touch about the next steps."
            : "Thank you for letting us know. Your relationship officer can talk you through other options."}
        </p>
        {result.responded_at && (
          <p className="text-xs text-muted-foreground">Recorded {formatDateTime(result.responded_at)}</p>
        )}
      </CardContent>
    </Card>
  )
}

/** Accept or Decline, for when the link didn't say which, or the applicant closed the PIN dialog. */
function AnswerButtons({ disabled, onChoose }: { disabled: boolean; onChoose: (answer: LinkedAnswer) => void }) {
  return (
    <div className="flex gap-2">
      <Button variant="outline" className="flex-1" disabled={disabled} onClick={() => onChoose("decline")}>
        <X aria-hidden /> Decline
      </Button>
      <Button className="flex-1" disabled={disabled} onClick={() => onChoose("accept")}>
        <Check aria-hidden /> Accept offer
      </Button>
    </div>
  )
}

/**
 * The page the counter-offer email's Accept and Decline buttons open. The terms are in the email; here the applicant
 * only confirms their answer with the PIN from the same email, without signing in. When the link says which button
 * they pressed, the PIN dialog opens straight away. The loan id comes from the link; it's asked for only when the
 * link has none. The answer is final.
 */
export function CounterOfferAnswerView({
  loanId: linkedLoanId,
  answer: linkedAnswer = null,
}: {
  loanId: string
  /** The button pressed in the email, when the link says. */
  answer?: LinkedAnswer | null
}) {
  const [loanId, setLoanId] = useState(linkedLoanId)
  // The answer being confirmed in the PIN dialog; opens at once when the link carries it and a loan id.
  const [confirming, setConfirming] = useState<LinkedAnswer | null>(linkedLoanId ? linkedAnswer : null)
  const { mutate: answer, data: result, error, isPending, reset } = useAnswerCounterOffer()
  const hasLoanId = loanId.trim() !== ""

  const close = () => {
    setConfirming(null)
    reset()
  }

  return (
    <div className="min-h-svh bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-14 max-w-xl items-center gap-3 px-4">
          <BrandMark />
          <span className="text-sm font-semibold">{BRAND.bank_name}</span>
          <span className="ml-auto inline-flex items-center gap-1 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5" aria-hidden /> Secure answer
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-xl space-y-4 px-4 py-10">
        {result ? (
          <AnswerResult result={result} />
        ) : (
          <Card>
            <CardContent className="space-y-5 py-2">
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/[0.08] text-primary">
                <MailOpen className="size-5" aria-hidden />
              </span>
              <div className="space-y-1">
                <h1 className="text-xl font-semibold tracking-tight">Answer your counter offer</h1>
                <p className="text-sm text-muted-foreground">
                  The new terms are in the email we sent you. Choose your answer, then confirm it with the PIN from the
                  same email.
                </p>
              </div>
              {!linkedLoanId && (
                <div className="space-y-1.5">
                  <Label htmlFor="loan-id">Loan ID</Label>
                  <Input
                    id="loan-id"
                    value={loanId}
                    onChange={(event) => setLoanId(event.target.value)}
                    placeholder="From the email"
                    autoComplete="off"
                  />
                </div>
              )}
              <AnswerButtons disabled={!hasLoanId} onChoose={setConfirming} />
            </CardContent>
          </Card>
        )}
        <p className="text-center text-xs text-muted-foreground">
          {BRAND.bank_name} is licensed by the Central Bank of Nigeria. We will never ask for your PIN by phone or SMS.
        </p>
      </main>
      <AnswerPinDialog
        // A fresh PIN field for each answer chosen.
        key={confirming ?? "closed"}
        answer={result ? null : confirming}
        isPending={isPending}
        error={error ? failureMessage(error) : null}
        onClose={close}
        onSubmit={(pin) => {
          if (confirming) answer({ loan_id: loanId.trim(), pin, status: confirming })
        }}
      />
    </div>
  )
}
