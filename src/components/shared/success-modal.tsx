"use client"

import { Check, type LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import { Burst } from "@/components/shared/burst"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

interface SuccessAction {
  label: string
  icon?: LucideIcon
  onClick: () => void
}

interface SuccessModalProps {
  open: boolean
  /** Closing by Esc, the backdrop or ✕. Usually the same as the primary action. */
  onClose: () => void
  title: string
  description: ReactNode
  /** What was done, e.g. the reference and amount, in a two-column card. */
  facts?: { label: string; value: ReactNode }[]
  primaryAction: SuccessAction
  secondaryAction?: SuccessAction
}

const BUTTON = "h-12 rounded-xl text-[15px] font-semibold"

/** A celebratory confirmation for a finished action: a ticked badge, what happened, and where to go next. */
export function SuccessModal({
  open,
  onClose,
  title,
  description,
  facts,
  primaryAction,
  secondaryAction,
}: SuccessModalProps) {
  const PrimaryIcon = primaryAction.icon
  const SecondaryIcon = secondaryAction?.icon
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        onOpenAutoFocus={(event) => event.preventDefault()}
        className="gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-[440px] [&>[data-slot=dialog-close]]:top-5 [&>[data-slot=dialog-close]]:right-5 [&>[data-slot=dialog-close]]:flex [&>[data-slot=dialog-close]]:size-9 [&>[data-slot=dialog-close]]:items-center [&>[data-slot=dialog-close]]:justify-center [&>[data-slot=dialog-close]]:rounded-full [&>[data-slot=dialog-close]]:bg-card [&>[data-slot=dialog-close]]:opacity-100 [&>[data-slot=dialog-close]]:shadow-xs"
      >
        <div className="relative bg-gradient-to-b from-success/[0.10] to-transparent px-8 pt-12 text-center">
          <Burst className="text-success/70" />
          <div className="relative mx-auto flex size-36 items-center justify-center rounded-full bg-success/[0.06]">
            <div className="flex size-[6.5rem] items-center justify-center rounded-full bg-success/[0.10]">
              <span className="relative flex size-16 items-center justify-center rounded-full bg-success text-white shadow-[0_10px_20px_-8px] shadow-success/70 duration-500 animate-in fade-in zoom-in-50">
                {/* A soft highlight so the badge reads as raised, not a flat dot. */}
                <span
                  aria-hidden
                  className="absolute inset-0 rounded-full bg-gradient-to-b from-white/25 to-transparent"
                />
                <Check
                  className="relative size-8 delay-150 duration-500 animate-in zoom-in-0"
                  strokeWidth={3.25}
                  aria-hidden
                />
              </span>
            </div>
          </div>
          <DialogTitle className="mt-5 text-2xl font-bold tracking-tight">{title}</DialogTitle>
          <DialogDescription className="mx-auto mt-2 max-w-[24rem] text-[15px] leading-relaxed text-pretty">
            {description}
          </DialogDescription>
        </div>

        {facts && facts.length > 0 && (
          <div className="px-7 pt-6">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3.5 rounded-2xl bg-muted/60 px-5 py-4">
              {facts.map((fact) => (
                <div key={fact.label} className="min-w-0">
                  <dt className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                    {fact.label}
                  </dt>
                  <dd className="mt-1 text-sm font-medium break-words">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <div className={cn("mt-6 grid gap-3 border-t px-7 py-5", secondaryAction && "sm:grid-cols-2")}>
          {/* On phones the buttons stack with the main one on top; side by side it sits on the right. */}
          <Button className={cn(BUTTON, "sm:order-last")} onClick={primaryAction.onClick}>
            {PrimaryIcon && <PrimaryIcon aria-hidden />} {primaryAction.label}
          </Button>
          {secondaryAction && (
            <Button variant="secondary" className={BUTTON} onClick={secondaryAction.onClick}>
              {SecondaryIcon && <SecondaryIcon aria-hidden />} {secondaryAction.label}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
