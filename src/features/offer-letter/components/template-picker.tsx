"use client"

import { Check } from "lucide-react"
import { cn } from "@/lib/utils"
import type { OfferTemplate } from "../types/offer-letter"

/** Each design's name and what it's for. */
export const TEMPLATES: { value: OfferTemplate; name: string; description: string }[] = [
  {
    value: "term",
    name: "Term loan",
    description: "Classic letterhead, terms as a ledger, with the repayment schedule.",
  },
  {
    value: "overdraft",
    name: "Provisional overdraft",
    description: "Modern layout with key figures up front, interest on the utilised balance.",
  },
]

/** A tiny drawing of the classic letter: letterhead bands, a ledger and a schedule. */
function ClassicThumbnail() {
  return (
    <div aria-hidden className="h-full overflow-hidden rounded-sm bg-white shadow-xs">
      <div className="h-1 bg-[#6e1d63]" />
      <div className="h-px bg-[#b8913a]" />
      <div className="space-y-1 p-1.5">
        <div className="flex items-center gap-1">
          <span className="size-2 rounded-full bg-[#6e1d63]/70" />
          <span className="h-1 w-6 rounded bg-[#6e1d63]/60" />
        </div>
        <div className="mx-auto h-1 w-10 rounded bg-[#4a1243]/70" />
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className="flex gap-0.5">
            <span className="h-1 w-4 rounded-[1px] bg-[#f0e3ec]" />
            <span className="h-1 flex-1 rounded-[1px] bg-neutral-200" />
          </div>
        ))}
        <div className="h-1 rounded-[1px] bg-[#6e1d63]" />
        <div className="h-1 rounded-[1px] bg-[#f0e3ec]" />
        <div className="h-1 rounded-[1px] bg-neutral-100" />
      </div>
    </div>
  )
}

/** A tiny drawing of the provisional letter: the plum rail, the stamp and the figure tiles. */
function ProvisionalThumbnail() {
  return (
    <div aria-hidden className="flex h-full overflow-hidden rounded-sm bg-white shadow-xs">
      <div className="w-2 bg-gradient-to-b from-[#6e1d63] to-[#4a1243]" />
      <div className="flex-1 space-y-1 p-1.5">
        <div className="flex items-center justify-between">
          <span className="h-1 w-6 rounded bg-[#6e1d63]/70" />
          <span className="h-1.5 w-4 -rotate-6 rounded-[1px] border border-[#b8913a]" />
        </div>
        <div className="h-2.5 rounded-[2px] bg-[#f7eff5]" />
        <div className="h-1 w-12 rounded bg-[#4a1243]/70" />
        <div className="grid grid-cols-4 gap-0.5">
          {[0, 1, 2, 3].map((tile) => (
            <span key={tile} className="h-2 rounded-[1px] border border-neutral-200" />
          ))}
        </div>
        {[0, 1, 2].map((row) => (
          <div key={row} className="flex items-center gap-0.5">
            <span className="size-1 rounded-[1px] bg-[#6e1d63]" />
            <span className="h-1 flex-1 rounded-[1px] bg-neutral-200" />
          </div>
        ))}
      </div>
    </div>
  )
}

/** The two offer letter designs as cards to pick from, each with a small drawing of it. */
export function TemplatePicker({
  value,
  onChange,
}: {
  value: OfferTemplate
  onChange: (value: OfferTemplate) => void
}) {
  return (
    <div role="radiogroup" aria-label="Letter design" className="grid gap-3 sm:grid-cols-2">
      {TEMPLATES.map((template) => {
        const isSelected = template.value === value
        return (
          <button
            key={template.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(template.value)}
            className={cn(
              "flex items-stretch gap-3.5 rounded-xl border bg-card p-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isSelected ? "border-primary ring-1 ring-primary" : "hover:border-primary/40 hover:bg-muted/40",
            )}
          >
            <span className="h-[5.5rem] w-16 shrink-0 rounded-md bg-muted p-1.5">
              {template.value === "term" ? <ClassicThumbnail /> : <ProvisionalThumbnail />}
            </span>
            <span className="min-w-0 flex-1 py-0.5">
              <span className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">{template.name}</span>
                {isSelected && (
                  <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-3" aria-hidden />
                  </span>
                )}
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{template.description}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
