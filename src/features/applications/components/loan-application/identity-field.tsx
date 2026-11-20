"use client"

import { useMutation } from "@tanstack/react-query"
import { BadgeCheck, Loader2, ShieldCheck } from "lucide-react"
import { useState } from "react"
import { useFormContext, useWatch } from "react-hook-form"
import { Button } from "@/components/ui/button"
import type { Identity, IdentityVerification } from "@/features/api/types/identities/identities.types"
import { errorMessage, getApiErrorDetails } from "@/lib/api/errors"
import { cn } from "@/lib/utils"
import { TextField, type TextFieldProps } from "./form-fields"
import { verifiedHint } from "./identity-prefill"
import type { LoanApplicationFormValues } from "./schema"

interface IdentityFieldProps extends Omit<TextFieldProps, "hint"> {
  /** Checks the field's value with the identity service. */
  request: (value: string) => Promise<IdentityVerification>
  /** True when the value is complete enough to check, e.g. 11 digits for a BVN. */
  isCheckable: (value: string) => boolean
  /** Fills in the rest of the form from what the service returned. */
  onVerified?: (identity: Identity) => void
  /** Called when the service can't be reached (anything but "couldn't verify"), so the form can be filled by hand. */
  onUnavailable?: () => void
}

/** The API's message without the field it names first: "bvn_number: Could not verify…" → "Could not verify…". */
function plainMessage(error: unknown) {
  return errorMessage(error).replace(/^[a-z_]+: /, "")
}

/**
 * A BVN, NIN, RC or licence number with a Verify button beside it. A verified number says whose it is under the
 * field and fills in what the service returned; changing the number clears that.
 */
export function IdentityField({ request, isCheckable, onVerified, onUnavailable, span, ...field }: IdentityFieldProps) {
  const form = useFormContext<LoanApplicationFormValues>()
  const value = useWatch({ control: form.control, name: field.name })
  const current = typeof value === "string" ? value.trim() : ""
  // The number last verified and whose it is; only shown while the field still holds that number.
  const [verified, setVerified] = useState<Identity | null>(null)
  const { mutate, isPending, error, reset } = useMutation({ mutationFn: request, meta: { handlesOwnErrors: true } })
  const isCurrent = verified !== null && verified.identifier.toUpperCase() === current.toUpperCase()

  const verify = () => {
    if (!isCheckable(current)) {
      void form.trigger(field.name, { shouldFocus: true })
      return
    }
    mutate(current, {
      onSuccess: ({ identity }) => {
        setVerified(identity)
        onVerified?.(identity)
      },
      // 400 means the service couldn't verify the number; anything else means it couldn't be reached.
      onError: (failure) => {
        if (getApiErrorDetails(failure).status !== 400) onUnavailable?.()
      },
    })
  }

  return (
    <div
      className={cn("grid items-start gap-x-2 gap-y-1.5 sm:grid-cols-[minmax(0,1fr)_auto]", span && "sm:col-span-2")}
    >
      <TextField
        {...field}
        autoComplete="off"
        onInput={() => error && reset()}
        hint={isCurrent ? verifiedHint(verified) : undefined}
      />
      <Button
        type="button"
        variant={isCurrent ? "outline" : "secondary"}
        className="sm:mt-[1.375rem]"
        onClick={verify}
        disabled={isPending}
      >
        {isPending && <Loader2 className="animate-spin" aria-hidden />}
        {!isPending && isCurrent && <BadgeCheck className="text-success" aria-hidden />}
        {!isPending && !isCurrent && <ShieldCheck aria-hidden />}
        {isCurrent ? "Verified" : "Verify"}
      </Button>
      {error && <p className="text-sm text-destructive sm:col-span-2">{plainMessage(error)}</p>}
    </div>
  )
}
