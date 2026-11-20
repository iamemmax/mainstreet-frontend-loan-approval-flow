"use client"

import { LoanDetail } from "./loan-detail/loan-detail"

/** One application, from the loans API, for every role. Only the role of its current stage can act on it. */
export function ApplicationPage({ id }: { id: string }) {
  return <LoanDetail id={id} />
}
