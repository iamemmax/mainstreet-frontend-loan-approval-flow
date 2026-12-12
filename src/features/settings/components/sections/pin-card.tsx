"use client"

import { useState } from "react"
import { toast } from "sonner"
import { FormCard } from "@/components/shared/form-card"
import type { CurrentUser } from "@/features/api/types/auth/auth.types"
import { useAuth } from "@/features/auth/hooks/AuthContext"
import { SetPinForm } from "./set-pin-form"

/** Sets or replaces the security PIN that confirms advancing and returning applications. */
export function PinCard() {
  const {
    authState: { user: me },
    authDispatch,
  } = useAuth()
  // Remounts the form after a save, so it starts empty again.
  const [saves, setSaves] = useState(0)
  const hasPin = me?.has_pin ?? false

  const onSaved = (user: CurrentUser) => {
    authDispatch?.({ type: "LOGIN", payload: user })
    setSaves((count) => count + 1)
    toast.success(hasPin ? "PIN changed. Use your new PIN from now on." : "PIN set.")
  }

  return (
    <FormCard
      title="Security PIN"
      description={
        hasPin
          ? "Your PIN confirms sending applications on and returning them. Set a new one here, also after it locks."
          : "You haven't set a PIN yet. You need one to send applications on or return them."
      }
    >
      <div className="grid gap-8 md:grid-cols-[minmax(0,22rem)_1fr]">
        <SetPinForm key={saves} submitLabel={hasPin ? "Change PIN" : "Set PIN"} onSaved={onSaved} />
        <div className="self-start rounded-xl bg-muted/50 px-5 py-4 text-sm text-muted-foreground">
          <p>Choose 4 digits that aren&apos;t repeated or a straight run like 1234.</p>
          <p className="mt-2">
            Five wrong PINs in a row lock it until you set a new one here. Never share your PIN, including with IT.
          </p>
        </div>
      </div>
    </FormCard>
  )
}
