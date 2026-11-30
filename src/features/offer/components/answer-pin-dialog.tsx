"use client"

import { Check, Loader2, X } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { LinkedAnswer } from "../utils/linked-loan-id"

/** The PIN in the email: 4 to 10 digits, as the API takes it. */
const PIN_PATTERN = /^\d{4,10}$/

/** What the dialog says for each answer. */
const COPY: Record<LinkedAnswer, { title: string; body: string; confirm: string }> = {
  accept: {
    title: "Accept this offer?",
    body: "Enter the PIN from our email to accept the new terms.",
    confirm: "Accept offer",
  },
  decline: {
    title: "Decline this offer?",
    body: "Enter the PIN from our email to decline the new terms.",
    confirm: "Decline offer",
  },
}

/**
 * Asks for the PIN from the email before an answer is sent. The answer is final, so the dialog says so; a refused
 * PIN keeps it open with the reason, ready for another try.
 */
export function AnswerPinDialog({
  answer,
  isPending,
  error,
  onSubmit,
  onClose,
}: {
  /** The answer being confirmed; null keeps the dialog closed. */
  answer: LinkedAnswer | null
  isPending: boolean
  /** Why the last try was refused, in the applicant's words. */
  error: string | null
  onSubmit: (pin: string) => void
  onClose: () => void
}) {
  const [pin, setPin] = useState("")
  const copy = answer ? COPY[answer] : COPY.accept
  const canSubmit = PIN_PATTERN.test(pin) && !isPending

  return (
    <Dialog open={answer !== null} onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault()
            if (canSubmit) onSubmit(pin)
          }}
        >
          <DialogHeader>
            <DialogTitle>{copy.title}</DialogTitle>
            <DialogDescription>{copy.body} You can&apos;t change your answer afterwards.</DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="answer-pin">PIN</Label>
            <Input
              id="answer-pin"
              type="password"
              value={pin}
              onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 10))}
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              className="tabular h-12 text-center text-lg tracking-[0.4em]"
              placeholder="••••••"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "answer-pin-error" : undefined}
            />
            {error && (
              <p id="answer-pin-error" className="text-sm text-destructive">
                {error}
              </p>
            )}
          </div>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" variant={answer === "decline" ? "destructive" : "default"} disabled={!canSubmit}>
              {isPending && <Loader2 className="animate-spin" aria-hidden />}
              {!isPending && answer === "decline" && <X aria-hidden />}
              {!isPending && answer !== "decline" && <Check aria-hidden />}
              {copy.confirm}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
