"use client"

import { Eye, EyeOff, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { formatPhone, maskPhone, maskValue } from "@/lib/format/mask"
import { cn } from "@/lib/utils"
import { useTimedReveal } from "./reveal-toggle"

type MaskKind = "bvn" | "nin" | "phone" | "account" | "id"

interface MaskedValueProps {
  value: string
  kind: MaskKind
  /** Called when the value is revealed, so the reveal can be audited. */
  onReveal?: () => void
  /**
   * Set when a group reveal (`useTimedReveal` + `RevealToggle`) controls this value: it then shows no icon of its own.
   * Left out, the value has its own eye button.
   */
  revealed?: boolean
  className?: string
}

const LABEL: Record<MaskKind, string> = {
  bvn: "BVN",
  nin: "NIN",
  phone: "phone number",
  account: "account number",
  id: "ID number",
}
/** The value as shown: masked, or in full once revealed. */
function shownValue(value: string, kind: MaskKind, revealed: boolean) {
  if (kind === "phone") return revealed ? formatPhone(value) : maskPhone(value)
  return revealed ? value : maskValue(value)
}

/** Sensitive identifiers are masked by default; revealing needs `pii:reveal`. */
export function MaskedValue({ value, kind, onReveal, revealed: groupRevealed, className }: MaskedValueProps) {
  const { allowed, revealed, toggle } = useTimedReveal()

  if (groupRevealed !== undefined) {
    return (
      <span className={cn("tabular font-mono text-[0.8125rem]", className)}>
        {shownValue(value, kind, groupRevealed)}
      </span>
    )
  }

  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      <span className="tabular font-mono text-[0.8125rem]">{shownValue(value, kind, revealed)}</span>
      {allowed ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={revealed ? `Hide ${LABEL[kind]}` : `Reveal ${LABEL[kind]}`}
          aria-pressed={revealed}
          onClick={() => {
            if (!revealed) onReveal?.()
            toggle()
          }}
        >
          {revealed ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
        </Button>
      ) : (
        <Tooltip>
          <TooltipTrigger asChild>
            <span
              tabIndex={0}
              className="inline-flex size-6 items-center justify-center text-muted-foreground"
              aria-label={`${LABEL[kind]} hidden`}
            >
              <Lock className="size-3" aria-hidden />
            </span>
          </TooltipTrigger>
          <TooltipContent>Your role can&apos;t reveal the {LABEL[kind]}</TooltipContent>
        </Tooltip>
      )}
    </span>
  )
}
