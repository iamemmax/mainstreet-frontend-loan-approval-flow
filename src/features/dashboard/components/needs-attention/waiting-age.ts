import { differenceInCalendarDays } from "date-fns"
import type { Tone } from "@/components/shared/tone"
import { pluralize } from "@/lib/format/money"

/** Days at the stage after which an application is slow (amber), and stuck (red). */
const SLOW_AFTER_DAYS = 3
const STUCK_AFTER_DAYS = 7

/** Whole days since the application last moved. */
export function daysWaiting(updatedAt: string, now: Date): number {
  return Math.max(0, differenceInCalendarDays(now, new Date(updatedAt)))
}

/** How worrying a wait is: fine, slow, or stuck. */
export function waitingTone(days: number): Tone {
  if (days >= STUCK_AFTER_DAYS) return "danger"
  if (days >= SLOW_AFTER_DAYS) return "warning"
  return "neutral"
}

/** "Today", "1 day", "12 days". */
export function waitingText(days: number): string {
  return days === 0 ? "Today" : pluralize(days, "day")
}
