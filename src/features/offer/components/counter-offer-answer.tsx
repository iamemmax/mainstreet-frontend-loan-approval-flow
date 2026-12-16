"use client"

import { Check, CircleCheck, CircleX, MailOpen, ShieldCheck, X } from "lucide-react"
import { useState, type ReactNode } from "react"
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
import { cn } from "@/lib/utils"
import type { LinkedAnswer } from "../utils/linked-loan-id"
import { AnswerPinDialog } from "./answer-pin-dialog"

/** What each refusal from the API means for the applicant. */
const ERROR_BY_STATUS: Record<number, string> = {
  400: "That PIN isn't right. Check the email and try again. After 5 wrong PINs the offer locks until we send a new one.",
  404: "There's no loan offer waiting for an answer on this loan. It may have been answered already.",
  429: "Too many tries. Please wait an hour, then try again.",
}

/** The applicant-facing message for a failed answer. */
function failureMessage(error: unknown) {
  return ERROR_BY_STATUS[getApiErrorDetails(error).status] ?? errorMessage(error)
}

/** A round tinted icon at the top of the card. */
function CardIcon({ children, tone }: { children: ReactNode; tone: "primary" | "success" | "muted" }) {
  return (
    <span className={cn("mx-auto flex size-14 items-center justify-center rounded-full", ICON_TONE[tone])}>
      {children}
    </span>
  )
}

const ICON_TONE = {
  primary: "bg-primary/[0.08] text-primary",
  success: "bg-success/10 text-success",
  muted: "bg-muted text-muted-foreground",
} as const

/** The answer, once it's in: what they accepted or declined, and when. */
function AnswerResult({ result }: { result: CounterOfferAnswer }) {
  const accepted = result.applicant_response === "APPROVED"
  return (
    <div className="space-y-5 text-center">
      <CardIcon tone={accepted ? "success" : "muted"}>
        {accepted ? <CircleCheck className="size-7" aria-hidden /> : <CircleX className="size-7" aria-hidden />}
      </CardIcon>
      <div className="space-y-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">{accepted ? "Offer accepted" : "Offer declined"}</h1>
        <p className="text-sm text-muted-foreground">
          {accepted
            ? "Thank you. Your relationship officer will be in touch about the next steps."
            : "Thank you for letting us know. Your relationship officer can talk you through other options."}
        </p>
      </div>
      <dl className="grid grid-cols-3 divide-x rounded-xl border bg-muted/30 text-sm">
        {[
          ["Amount", formatNaira(nairaToKobo(Number(result.amount)))],
          ["Tenor", `${result.tenor_months} months`],
          ["Rate", `${Number(result.interest_rate).toFixed(2)}% flat`],
        ].map(([label, value]) => (
          <div key={label} className="px-2 py-3">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      {result.applicant_responded_at && (
        <p className="text-xs text-muted-foreground">
          {result.reference} · Recorded {formatDateTime(result.applicant_responded_at)}
        </p>
      )}
    </div>
  )
}

/** Accept above Decline, full width, for when the link didn't say which or the PIN dialog was closed. */
function AnswerButtons({ disabled, onChoose }: { disabled: boolean; onChoose: (answer: LinkedAnswer) => void }) {
  return (
    <div className="grid gap-2.5">
      <Button size="lg" className="h-11" disabled={disabled} onClick={() => onChoose("accept")}>
        <Check aria-hidden /> Accept offer
      </Button>
      <Button size="lg" variant="outline" className="h-11" disabled={disabled} onClick={() => onChoose("decline")}>
        <X aria-hidden /> Decline
      </Button>
    </div>
  )
}

/** Before an answer: what to do, the loan id when the link had none, and the two answers. */
function AnswerPrompt({
  askLoanId,
  loanId,
  onLoanIdChange,
  onChoose,
}: {
  askLoanId: boolean
  loanId: string
  onLoanIdChange: (value: string) => void
  onChoose: (answer: LinkedAnswer) => void
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-4 text-center">
        <CardIcon tone="primary">
          <MailOpen className="size-6" aria-hidden />
        </CardIcon>
        <div className="space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight">Answer your loan offer</h1>
          <p className="text-sm text-muted-foreground">
            The terms are in the email we sent you. Choose your answer, then confirm it with the PIN from the same
            email.
          </p>
        </div>
      </div>
      {askLoanId && (
        <div className="space-y-1.5">
          <Label htmlFor="loan-id">Loan ID</Label>
          <Input
            id="loan-id"
            value={loanId}
            onChange={(event) => onLoanIdChange(event.target.value)}
            placeholder="From the email"
            autoComplete="off"
          />
        </div>
      )}
      <AnswerButtons disabled={loanId.trim() === ""} onChoose={onChoose} />
    </div>
  )
}

/**
 * The page the counter-offer email's Accept and Decline buttons open, centred on the screen. The terms are in the
 * email; here the applicant only confirms their answer with the PIN from the same email, without signing in. When
 * the link says which button they pressed, the PIN dialog opens straight away. The loan id comes from the link; it's
 * asked for only when the link has none. The answer is final.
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

  const close = () => {
    setConfirming(null)
    reset()
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-muted/40 bg-[radial-gradient(ellipse_at_top,var(--color-accent),transparent_55%)] px-4 py-10">
      <main className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-2.5 text-center">
          <BrandMark />
          <span className="text-base font-semibold">{BRAND.bank_name}</span>
          <span className="inline-flex items-center gap-1 rounded-full border bg-background/70 px-2.5 py-0.5 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5 text-success" aria-hidden /> Secure answer
          </span>
        </div>
        <Card className="shadow-lg">
          <CardContent className="px-6 py-4 sm:px-8">
            {result ? (
              <AnswerResult result={result} />
            ) : (
              <AnswerPrompt
                askLoanId={!linkedLoanId}
                loanId={loanId}
                onLoanIdChange={setLoanId}
                onChoose={setConfirming}
              />
            )}
          </CardContent>
        </Card>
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
