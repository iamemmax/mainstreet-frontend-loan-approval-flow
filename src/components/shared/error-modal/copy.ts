import type { ApiErrorDetails } from "@/lib/api/errors"

export type ErrorTone = "danger" | "warning"

export interface ErrorCopy {
  tone: ErrorTone
  icon: "x" | "lock" | "clock"
  title: string
  description: string
  steps: string[]
}

const SESSION_ENDED: Omit<ErrorCopy, "description"> = {
  tone: "warning",
  icon: "lock",
  title: "Your session has ended",
  steps: ["Sign in again to carry on.", "Anything you hadn't saved on this page will need entering again."],
}

const BY_CODE: Record<string, Omit<ErrorCopy, "description">> = {
  unauthorized: SESSION_ENDED,
  invalid_credentials: {
    tone: "danger",
    icon: "lock",
    title: "Couldn't sign you in",
    steps: [
      "Check your work email and password, then try again.",
      "Forgotten your password? Ask your system administrator.",
    ],
  },
  unauthenticated: SESSION_ENDED,
  server_error: {
    tone: "danger",
    icon: "x",
    title: "The server ran into a problem",
    steps: [
      "Wait a moment, then try again.",
      "If it keeps failing, contact MoneyLot support and say what you were doing.",
    ],
  },
  invalid_response: {
    tone: "danger",
    icon: "x",
    title: "Something didn't add up",
    steps: [
      "Refresh the page and try again.",
      "If it keeps happening, contact MoneyLot support with the time it happened.",
    ],
  },
  network: {
    tone: "warning",
    icon: "clock",
    title: "Couldn't reach the server",
    steps: ["Check your internet connection.", "Then try again. Nothing you entered has been lost."],
  },
  forbidden: {
    tone: "danger",
    icon: "x",
    title: "Not allowed",
    steps: [
      "Check you're signed in as the right staff member.",
      "Ask a system administrator to grant your role access.",
    ],
  },
  pin_locked: {
    tone: "warning",
    icon: "lock",
    title: "PIN locked",
    steps: [
      "Wait 15 minutes, then try again.",
      "If you've forgotten your PIN, ask a system administrator to reset it.",
    ],
  },
  checks_outstanding: {
    tone: "warning",
    icon: "clock",
    title: "Not ready yet",
    steps: ["Open the Verification tab and run the outstanding checks.", "Come back and complete verification."],
  },
  checks_failed: {
    tone: "danger",
    icon: "x",
    title: "A check failed",
    steps: [
      "Review the failed check on the Verification tab.",
      "Return or reject the application, or ask a supervisor to override.",
    ],
  },
  not_assessed: {
    tone: "warning",
    icon: "clock",
    title: "Assessment needed",
    steps: ["Open the Assessment tab and save the credit assessment.", "Then submit for approval."],
  },
  incomplete: {
    tone: "warning",
    icon: "clock",
    title: "Application incomplete",
    steps: ["Add what's listed above on the Applicant & parties tab.", "Then submit the application again."],
  },
}

const BY_STATUS: Record<number, Omit<ErrorCopy, "description">> = {
  400: {
    tone: "warning",
    icon: "clock",
    title: "Check the details",
    steps: ["Close this and correct each one in the form.", "Then save again. Nothing you entered has been lost."],
  },
  404: {
    tone: "danger",
    icon: "x",
    title: "Not found",
    steps: ["It may have been removed or you may not have access to it.", "Go back and open it again from the list."],
  },
  409: {
    tone: "warning",
    icon: "clock",
    title: "Can't do that right now",
    steps: [
      "Someone may have just changed this. Refresh to see the latest status.",
      "Check the Activity tab for what changed.",
    ],
  },
  422: {
    tone: "warning",
    icon: "clock",
    title: "Check the details",
    steps: ["Correct what's described above.", "Then try again."],
  },
}

const FALLBACK: Omit<ErrorCopy, "description"> = {
  tone: "danger",
  icon: "x",
  title: "Something went wrong",
  steps: ["Try again in a moment.", "If it keeps happening, contact MoneyLot support with the time it happened."],
}

/** The title, icon and next steps for a failed request, with its message as the description. */
export function errorCopy(details: ApiErrorDetails): ErrorCopy {
  const base = BY_CODE[details.code] ?? BY_STATUS[details.status] ?? FALLBACK
  // Field errors are listed one by one under the description, so it only introduces them.
  const description = details.fieldErrors ? "A few things need correcting:" : details.message
  return { ...base, description }
}

/** "current_password" → "Current password". */
export function fieldLabel(field: string) {
  const words = field.replace(/_/g, " ")
  return words.charAt(0).toUpperCase() + words.slice(1)
}
