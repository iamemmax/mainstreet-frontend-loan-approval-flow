import type { LucideIcon } from "lucide-react"
import Link from "next/link"
import { TONE_TILE, type Tone } from "@/components/shared/tone"
import { formatCount, formatNaira } from "@/lib/format/money"
import { cn } from "@/lib/utils"

export interface WorkTileProps {
  label: string
  icon: LucideIcon
  tone: Tone
  count: number
  /** Kobo: what the applications add up to. */
  amount: number
  href: string
  onNavigate?: () => void
}

/** One kind of work as a tile: its count, what it adds up to, and a link to the list. Quiet when there's none. */
export function WorkTile({ label, icon: Icon, tone, count, amount, href, onNavigate }: WorkTileProps) {
  const isEmpty = count === 0
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "group flex flex-col gap-3 rounded-xl border p-3.5 transition-colors hover:border-foreground/15 hover:bg-muted/40",
        isEmpty && "bg-muted/30",
      )}
    >
      <span className="truncate text-xs font-medium text-muted-foreground">{label}</span>
      <span className="flex items-center gap-2.5">
        <span
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-lg",
            isEmpty ? TONE_TILE.neutral : TONE_TILE[tone],
          )}
        >
          <Icon className="size-4" aria-hidden />
        </span>
        <span className="min-w-0">
          <span
            className={cn(
              "tabular block text-2xl leading-none font-bold tracking-tight",
              isEmpty && "text-muted-foreground",
            )}
          >
            {formatCount(count)}
          </span>
          <span className="tabular mt-1 block truncate text-xs text-muted-foreground">
            {isEmpty ? "None right now" : formatNaira(amount, "compact")}
          </span>
        </span>
      </span>
    </Link>
  )
}
