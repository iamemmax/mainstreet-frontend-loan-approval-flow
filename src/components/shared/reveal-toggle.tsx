"use client"

import { Eye, EyeOff } from "lucide-react"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { useCan } from "@/features/auth/hooks/use-session"

/** Revealed numbers hide again on their own after this long. */
export const REMASK_AFTER_MS = 30_000

/**
 * Whether masked numbers are showing, for one value or a whole group. Hides again after 30 seconds. `allowed` is
 * false for roles without `pii:reveal`, who never see the numbers.
 */
export function useTimedReveal() {
  const allowed = useCan("pii:reveal")
  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    if (!revealed) return
    const id = setTimeout(() => setRevealed(false), REMASK_AFTER_MS)
    return () => clearTimeout(id)
  }, [revealed])

  return { allowed, revealed: allowed && revealed, toggle: () => setRevealed((current) => !current) }
}

/** One button that shows or hides a group of masked numbers, e.g. everything on one person. */
export function RevealToggle({
  revealed,
  onToggle,
  label = "numbers",
}: {
  revealed: boolean
  onToggle: () => void
  /** What's being shown, for the button text: "Show numbers". */
  label?: string
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="h-7 shrink-0 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground"
      aria-pressed={revealed}
      onClick={onToggle}
    >
      {revealed ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
      {revealed ? `Hide ${label}` : `Show ${label}`}
    </Button>
  )
}
