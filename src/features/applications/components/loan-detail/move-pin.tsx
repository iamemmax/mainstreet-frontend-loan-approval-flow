"use client"

import { KeyRound } from "lucide-react"
import { ModalBody, ModalHeader, ModalNote } from "@/components/shared/modal"
import { usePinConfirm, type PinRequest } from "@/components/shared/pin-confirm"
import { Button } from "@/components/ui/button"
import type { CurrentUser } from "@/features/api/types/auth/auth.types"
import { SetPinForm } from "@/features/settings/components/sections/set-pin-form"
import { getApiErrorDetails } from "@/lib/api/errors"

/** Why a move can't go ahead until the PIN is set: none yet, or locked after 5 wrong tries. */
export type PinProblem = "pin_not_set" | "pin_locked"

const PIN_PROBLEM_NOTE: Record<PinProblem, string> = {
  pin_not_set: "You haven't set a security PIN yet. Set one now; it confirms every move you make.",
  pin_locked: "Your PIN is locked after 5 wrong tries. Set a new one with your password to carry on.",
}

/**
 * Asks for the PIN in the PIN modal before a move runs. A wrong PIN, or any other failure, shows in the modal; a PIN
 * not set or locked closes it and hands over to `onPinProblem`, which sets one.
 */
export function useConfirmMoveWithPin(onPinProblem: (problem: PinProblem) => void) {
  const pin = usePinConfirm()
  return (request: PinRequest) =>
    pin.confirm({
      ...request,
      closesOn: isPinProblem,
      run: async (code) => {
        try {
          return await request.run(code)
        } catch (error) {
          const { code: errorCode } = getApiErrorDetails(error)
          if (errorCode === "pin_not_set" || errorCode === "pin_locked") onPinProblem(errorCode)
          throw error
        }
      },
    })
}

/** True for the errors that need a PIN set before anything else: none yet, or locked. */
function isPinProblem(error: unknown): boolean {
  const { code } = getApiErrorDetails(error)
  return code === "pin_not_set" || code === "pin_locked"
}

/** Sets the security PIN inside the move dialog, then goes back to the move. */
export function SetPinStep({
  problem,
  onSaved,
  onCancel,
}: {
  problem: PinProblem
  onSaved: (user: CurrentUser) => void
  onCancel: () => void
}) {
  return (
    <>
      <ModalHeader icon={KeyRound} tone="primary" title="Set your security PIN" />
      <ModalBody>
        <ModalNote tone="warning">{PIN_PROBLEM_NOTE[problem]}</ModalNote>
        <SetPinForm
          submitLabel="Set PIN and continue"
          onSaved={onSaved}
          secondaryAction={
            <Button type="button" variant="outline" onClick={onCancel}>
              Not now
            </Button>
          }
        />
      </ModalBody>
    </>
  )
}
