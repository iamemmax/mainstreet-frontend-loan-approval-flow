"use client"

import { Check, CircleCheck, CircleX, Loader2, ShieldCheck, X } from "lucide-react"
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

type Answer = "accept" | "decline"

/** What each refusal from the API means for the applicant. */
const ERROR_BY_STATUS: Record<number, string> = {
  400: "The loan ID or PIN isn't right. Check the email and try again. After 5 wrong PINs the offer locks until we send a new one.",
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

/**
 * The page a counter-offer email links to: the applicant enters the PIN from the email and accepts or declines the
 * new terms, without signing in. The loan ID comes from the link when it carries one. The answer is final.
 */
export function CounterOfferAnswerView({ loanId: linkedLoanId }: { loanId: string }) {
  const [loanId, setLoanId] = useState(linkedLoanId)
  const [pin, setPin] = useState("")
  // The answer being confirmed; the API takes it as final, so it's asked twice.
  const [confirming, setConfirming] = useState<Answer | null>(null)
  const { mutate: answer, data: result, error, isPending, reset } = useAnswerCounterOffer()
  const canAnswer = loanId.trim() !== "" && /^\d{4,10}$/.test(pin)

  // A refused answer goes back to the PIN, so the applicant fixes it before choosing again.
  const submit = (status: Answer) =>
    answer({ loan_id: loanId.trim(), pin, status }, { onError: () => setConfirming(null) })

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
              <div className="space-y-1">
                <h1 className="text-xl font-semibold tracking-tight">Answer your counter offer</h1>
                <p className="text-sm text-muted-foreground">
                  Enter the PIN from our email to accept or decline the new terms. Your answer is final.
                </p>
              </div>
              {!linkedLoanId && (
                <div className="space-y-1.5">
                  <Label htmlFor="loan-id">Loan ID</Label>
                  <Input
                    id="loan-id"
                    value={loanId}
                    onChange={(event) => {
                      setLoanId(event.target.value)
                      reset()
                    }}
                    placeholder="From the email"
                    autoComplete="off"
                  />
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="pin">PIN</Label>
                <Input
                  id="pin"
                  value={pin}
                  onChange={(event) => {
                    setPin(event.target.value.replace(/\D/g, "").slice(0, 10))
                    setConfirming(null)
                    reset()
                  }}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  className="tabular h-12 text-center text-lg tracking-[0.4em]"
                  placeholder="••••••"
                  aria-invalid={Boolean(error)}
                />
              </div>
              {error && <p className="text-sm text-destructive">{failureMessage(error)}</p>}

              {confirming ? (
                <div className="space-y-3 rounded-xl bg-muted/60 p-4">
                  <p className="text-sm font-medium">
                    {confirming === "accept" ? "Accept this offer?" : "Decline this offer?"} You can&apos;t change your
                    answer afterwards.
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => setConfirming(null)}
                      disabled={isPending}
                    >
                      Go back
                    </Button>
                    <Button
                      className="flex-1"
                      variant={confirming === "accept" ? "default" : "destructive"}
                      onClick={() => submit(confirming)}
                      disabled={isPending}
                    >
                      {isPending && <Loader2 className="animate-spin" aria-hidden />}
                      {confirming === "accept" ? "Yes, accept" : "Yes, decline"}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    disabled={!canAnswer}
                    onClick={() => setConfirming("decline")}
                  >
                    <X aria-hidden /> Decline
                  </Button>
                  <Button className="flex-1" disabled={!canAnswer} onClick={() => setConfirming("accept")}>
                    <Check aria-hidden /> Accept offer
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}
        <p className="text-center text-xs text-muted-foreground">
          {BRAND.bank_name} is licensed by the Central Bank of Nigeria. We will never ask for your PIN by phone or SMS.
        </p>
      </main>
    </div>
  )
}
