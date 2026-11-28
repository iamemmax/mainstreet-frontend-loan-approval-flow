import type { LoanInvolvement } from "@/features/api/types/dashboard/dashboard.types"
import { INVOLVEMENT } from "./my-loans-columns"

/** A slice of the signed-in person's applications, by their part in them. */
export type InvolvementView = "all" | LoanInvolvement

/** What each view's empty table says. */
export const EMPTY_LINE: Record<InvolvementView, string> = {
  all: "Applications you book, work on or are waiting on show here.",
  AWAITING: "Nothing is waiting at your stage right now.",
  BOOKED: "Applications you book show here.",
  ACTED: "Applications you move, return, check or comment on show here.",
}

/**
 * The views that apply to this person: everything, then what's waiting at their stage (when they have one), what
 * they booked (relationship officers) and what they've worked on.
 */
export function involvementViews({ hasStage, isOfficer }: { hasStage: boolean; isOfficer: boolean }) {
  const views: { value: InvolvementView; label: string }[] = [{ value: "all", label: "All" }]
  if (hasStage) views.push({ value: "AWAITING", label: INVOLVEMENT.AWAITING.label })
  if (isOfficer) views.push({ value: "BOOKED", label: INVOLVEMENT.BOOKED.label })
  views.push({ value: "ACTED", label: INVOLVEMENT.ACTED.label })
  return views
}

/** The API's `involvement` filter for a view; none for "all". */
export function involvementFilter(view: InvolvementView): LoanInvolvement[] | undefined {
  return view === "all" ? undefined : [view]
}
