"use client"

import { SkipForward } from "lucide-react"
import { useState } from "react"
import { useFormContext, useWatch } from "react-hook-form"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { pluralize } from "@/lib/format/money"
import { hasGuarantorDetails, removeAllGuarantors } from "./guarantor-list"
import type { LoanApplicationFormValues } from "./schema"

/**
 * Moves past the Guarantors step without any guarantors. Forms left blank are simply dropped; when something has
 * been typed for a guarantor, it asks before throwing that away.
 */
export function SkipGuarantorsButton({ onSkipped, disabled }: { onSkipped: () => void; disabled?: boolean }) {
  const form = useFormContext<LoanApplicationFormValues>()
  const [isConfirming, setIsConfirming] = useState(false)

  const skip = () => {
    removeAllGuarantors(form)
    form.clearErrors("guarantors")
    onSkipped()
  }

  const onClick = () => {
    if (hasGuarantorDetails(form.getValues("guarantors"))) setIsConfirming(true)
    else skip()
  }

  const count = useWatch({ control: form.control, name: "guarantors" }).length
  return (
    <>
      <Button type="button" variant="ghost" onClick={onClick} disabled={disabled}>
        Skip guarantors <SkipForward aria-hidden />
      </Button>
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        tone="destructive"
        title="Skip guarantors?"
        description={`The ${pluralize(count, "guarantor")} you've started will be removed from this application. Collateral or documents you gave them will need a new owner.`}
        confirmLabel="Remove and skip"
        onConfirm={skip}
      />
    </>
  )
}
