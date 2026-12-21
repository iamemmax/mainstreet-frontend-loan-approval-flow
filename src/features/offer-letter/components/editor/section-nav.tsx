"use client"

import { useFormContext } from "react-hook-form"
import { cn } from "@/lib/utils"
import type { OfferLetter } from "../../types/offer-letter"
import type { EditorSectionId, EditorSectionInfo } from "./editor-sections"

/** True when any of the section's fields has an error. */
export function hasErrors(section: EditorSectionInfo, errors: Partial<Record<keyof OfferLetter, unknown>>): boolean {
  return section.fields.some((field) => errors[field] !== undefined)
}

/**
 * The editor's sections as a list down the side on a wide screen, or a row of chips across the top on a narrow
 * one. A dot marks a section with something to fix.
 */
export function SectionNav({
  sections,
  value,
  onChange,
  layout,
}: {
  sections: EditorSectionInfo[]
  value: EditorSectionId
  onChange: (section: EditorSectionId) => void
  layout: "list" | "chips"
}) {
  const { formState } = useFormContext<OfferLetter>()
  const isList = layout === "list"
  return (
    <nav
      aria-label="Letter sections"
      className={cn(isList ? "space-y-1" : "flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]")}
    >
      {sections.map((section, index) => {
        const isActive = section.id === value
        const Icon = section.icon
        return (
          <button
            key={section.id}
            type="button"
            aria-current={isActive ? "step" : undefined}
            onClick={() => onChange(section.id)}
            className={cn(
              "group flex shrink-0 items-center gap-3 rounded-lg text-left text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isList ? "w-full px-3 py-2.5" : "border px-3 py-1.5 text-[13px]",
              isActive && "bg-primary/[0.08] font-medium text-primary",
              isActive && !isList && "border-primary/30",
              !isActive && "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {isList ? (
              <span
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-md border bg-card",
                  isActive && "border-primary/30 text-primary",
                )}
              >
                <Icon className="size-3.5" aria-hidden />
              </span>
            ) : (
              <span className="text-xs tabular-nums opacity-60">{index + 1}</span>
            )}
            <span className="flex-1 whitespace-nowrap">{section.title}</span>
            {hasErrors(section, formState.errors) && (
              <span className="size-2 shrink-0 rounded-full bg-destructive" aria-label="Has something to fix" />
            )}
          </button>
        )
      })}
    </nav>
  )
}
