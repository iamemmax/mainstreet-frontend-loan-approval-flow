"use client"

import { useCallback, useState } from "react"
import { getApiErrorDetails } from "@/lib/api/errors"
import { withInlineErrors } from "@/lib/api/inline-errors"
import { PIN_LENGTH } from "./pin-pad"

/**
 * PIN state and submit handling. Any failure (a wrong PIN with the tries left, a locked PIN, a conflict) shows under
 * the PIN and the modal stays open, unless `closesOn` says the caller takes over from that error.
 */
export function usePinEntry(
  run: (pin: string) => Promise<unknown>,
  onDone: () => void,
  closesOn?: (error: unknown) => boolean,
) {
  const [pin, setPin] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const reset = useCallback(() => {
    setPin("")
    setError(null)
  }, [])

  const submit = async (value = pin) => {
    if (value.length !== PIN_LENGTH || submitting) return
    setSubmitting(true)
    setError(null)
    try {
      await withInlineErrors(() => run(value))
      onDone()
    } catch (e) {
      setPin("")
      if (closesOn?.(e)) onDone()
      else setError(getApiErrorDetails(e).message)
    } finally {
      setSubmitting(false)
    }
  }

  const change = (value: string) => {
    setPin(value)
    if (error) setError(null)
  }

  return { pin, error, submitting, ready: pin.length === PIN_LENGTH, change, submit, reset, setError }
}
