"use client"

import { Building2, Car, Fingerprint, Landmark, type LucideIcon } from "lucide-react"
import type { IdentityType } from "@/features/api/types/identities/identities.types"
import { cn } from "@/lib/utils"
import { LOOKUP_KINDS, LOOKUPS } from "../utils/lookups"

/** Each lookup's icon on the picker. */
const KIND_ICON: Record<IdentityType, LucideIcon> = {
  BVN: Landmark,
  NIN: Fingerprint,
  CAC: Building2,
  DRIVERS_LICENSE: Car,
}

/** What to look up, as four tiles with an icon and a hint; each tile is its own tab stop. */
export function KindPicker({ value, onChange }: { value: IdentityType; onChange: (kind: IdentityType) => void }) {
  return (
    <div role="radiogroup" aria-label="What to check" className="grid grid-cols-2 gap-2">
      {LOOKUP_KINDS.map((kind) => {
        const Icon = KIND_ICON[kind]
        const isPicked = kind === value
        return (
          <button
            key={kind}
            type="button"
            role="radio"
            aria-checked={isPicked}
            onClick={() => onChange(kind)}
            className={cn(
              "flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isPicked
                ? "border-primary/60 bg-primary/[0.06] shadow-xs"
                : "border-border/80 hover:border-border hover:bg-muted/50",
            )}
          >
            <span
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors",
                isPicked ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
              )}
            >
              <Icon className="size-4" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold">{LOOKUPS[kind].label}</span>
              <span className="block truncate text-xs text-muted-foreground">{LOOKUPS[kind].hint}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
