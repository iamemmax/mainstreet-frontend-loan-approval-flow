"use client"

import { Check } from "lucide-react"
import type { KeyboardEvent, ReactNode } from "react"
import { cn } from "@/lib/utils"

export interface ChoiceTile<T extends string | number> {
  value: T
  label: ReactNode
  /** A line under the label. */
  description?: ReactNode
  /** Drawn in the tile's icon box, e.g. a lucide icon or a small mark. */
  icon?: ReactNode
}

interface ChoiceTilesProps<T extends string | number> {
  "aria-label": string
  options: readonly ChoiceTile<T>[]
  value: T
  onChange: (value: T) => void
  /** "row" puts the icon beside the text; "stack" above it, for narrow tiles. */
  layout?: "row" | "stack"
  className?: string
}

/** The option an arrow key moves to from `index`, wrapping at either end; null for any other key. */
function stepIndex(index: number, count: number, key: string): number | null {
  if (key === "ArrowRight" || key === "ArrowDown") return (index + 1) % count
  if (key === "ArrowLeft" || key === "ArrowUp") return (index + count - 1) % count
  return null
}

/**
 * Pick one of a few options shown as cards: a bigger, more descriptive SegmentedControl for choices that need a line
 * of explanation. It behaves as a radio group: only the picked card is a tab stop and the arrow keys move the pick.
 */
export function ChoiceTiles<T extends string | number>({
  options,
  value,
  onChange,
  layout = "row",
  className,
  ...aria
}: ChoiceTilesProps<T>) {
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const next = stepIndex(index, options.length, event.key)
    if (next === null) return
    event.preventDefault()
    onChange(options[next].value)
    const tile = event.currentTarget.parentElement?.children[next]
    if (tile instanceof HTMLElement) tile.focus()
  }

  return (
    <div role="radiogroup" {...aria} className={cn("grid gap-2", className)}>
      {options.map((option, index) => {
        const isPicked = option.value === value
        return (
          <button
            key={String(option.value)}
            type="button"
            role="radio"
            aria-checked={isPicked}
            tabIndex={isPicked ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              "relative flex gap-3 rounded-xl border p-3 text-left transition-[border-color,background-color,box-shadow] outline-none focus-visible:ring-2 focus-visible:ring-ring",
              layout === "stack" ? "flex-col items-start" : "items-start",
              isPicked
                ? "border-primary/60 bg-primary/[0.05] shadow-xs ring-1 ring-primary/20"
                : "border-border/80 hover:border-border hover:bg-muted/40",
            )}
          >
            {option.icon && (
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors [&_svg]:size-[18px]",
                  isPicked ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                {option.icon}
              </span>
            )}
            <span className="min-w-0 flex-1 pr-5">
              <span className="block text-sm font-semibold">{option.label}</span>
              {option.description && (
                <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{option.description}</span>
              )}
            </span>
            <span
              aria-hidden
              className={cn(
                "absolute top-3 right-3 flex size-4 items-center justify-center rounded-full border transition-colors",
                isPicked ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card",
              )}
            >
              {isPicked && <Check className="size-2.5" strokeWidth={3} />}
            </span>
          </button>
        )
      })}
    </div>
  )
}
