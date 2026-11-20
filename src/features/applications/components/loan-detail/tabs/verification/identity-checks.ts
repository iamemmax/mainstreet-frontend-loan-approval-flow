import type {
  LoanApplicant,
  LoanDetail,
  LoanIdentityCheckType,
  NextOfKin,
} from "@/features/api/types/loans/loans.types"
import type { VerificationResult } from "../../../../types"

/** One identity check's latest result in this session, for one person, with the API's own message. */
export interface IdentityCheckResult {
  /** The person's `id` on the application. */
  personId: string
  type: LoanIdentityCheckType
  passed: boolean
  message: string
  /** ISO date-time. */
  at: string
}

/** Anyone on the application whose identity is checked; every one carries their own check results. */
export type CheckedPerson = LoanApplicant | NextOfKin

/** A person on the application, as the Verification tab lists them. */
export interface ApplicationPerson {
  /** e.g. "Applicant", "Next of kin", "Guarantor 2". */
  role: string
  record: CheckedPerson
}

type CheckFlag = "bvn_verified" | "nin_verified" | "cac_verified" | "drivers_license_verified"

/** The check card each identity check fills for the applicant, and the flag the API saves its result in. */
export const IDENTITY_CHECK: Record<
  LoanIdentityCheckType,
  { kind: VerificationResult["kind"]; flag: CheckFlag; label: string }
> = {
  BVN: { kind: "bvn", flag: "bvn_verified", label: "BVN" },
  NIN: { kind: "nin", flag: "nin_verified", label: "NIN" },
  CAC: { kind: "cac", flag: "cac_verified", label: "CAC" },
  DRIVERS_LICENSE: { kind: "drivers_license", flag: "drivers_license_verified", label: "driver's licence" },
}

/** The checks every person must pass before the application can leave verification, as the API requires. */
export const REQUIRED_FOR_EVERYONE: readonly LoanIdentityCheckType[] = ["BVN", "NIN"]

/** The applicant's identity checks: CAC only for SME applicants; the licence is optional. */
export function identityChecksFor(isSme: boolean): LoanIdentityCheckType[] {
  return isSme ? ["BVN", "NIN", "DRIVERS_LICENSE", "CAC"] : ["BVN", "NIN", "DRIVERS_LICENSE"]
}

/** The applicant, the next of kin, then the guarantors in order. */
export function peopleOf(loan: LoanDetail): ApplicationPerson[] {
  const guarantors = [...loan.guarantors].sort((a, b) => a.position - b.position)
  return [
    { role: "Applicant", record: loan.loan_applicant },
    { role: "Next of kin", record: loan.next_of_kin },
    ...guarantors.map((guarantor) => ({ role: `Guarantor ${guarantor.position + 1}`, record: guarantor })),
  ]
}

/** The person's number each check runs on; blank when they have none (e.g. no RC number). */
export function numberFor(type: LoanIdentityCheckType, person: CheckedPerson): string {
  const numbers: Record<LoanIdentityCheckType, string> = {
    BVN: person.bvn,
    NIN: person.nin,
    CAC: person.rc_number,
    DRIVERS_LICENSE: person.drivers_license_number,
  }
  return numbers[type]
}

/** This session's latest result for one person's check, while it agrees with what the API saved. */
function sessionResult(type: LoanIdentityCheckType, person: CheckedPerson, session: IdentityCheckResult[]) {
  const latest = session.filter((result) => result.personId === person.id && result.type === type).at(-1)
  // A later change to the number or name clears the saved flag, so a pass from earlier no longer counts.
  return latest && latest.passed === person[IDENTITY_CHECK[type].flag] ? latest : null
}

/**
 * One person's check as a result: this session's (with the API's message) while it agrees with the saved flag;
 * otherwise a set flag means it passed. Null when unchecked.
 */
export function personCheck(
  type: LoanIdentityCheckType,
  person: CheckedPerson,
  session: IdentityCheckResult[],
  checkedAt: string,
): VerificationResult | null {
  const { kind, flag, label } = IDENTITY_CHECK[type]
  const latest = sessionResult(type, person, session)
  if (latest) {
    return {
      kind,
      status: latest.passed ? "passed" : "failed",
      detail: latest.message,
      provider: "Identity service",
      at: latest.at,
    }
  }
  if (!person[flag]) return null
  return {
    kind,
    status: "passed",
    detail: `The name matches the verified ${label}.`,
    provider: "Identity service",
    at: checkedAt,
  }
}

/** One identity check still to run, and who it's for. */
export interface PendingCheck {
  type: LoanIdentityCheckType
  person: ApplicationPerson
}

/** Checks that never hold an application back: the ID may not be a licence. */
const OPTIONAL_CHECKS: readonly LoanIdentityCheckType[] = ["DRIVERS_LICENSE"]

/** The checks a person gets: the applicant's full set, BVN and NIN for everyone else. */
function checksForPerson(person: ApplicationPerson, isSme: boolean): LoanIdentityCheckType[] {
  return person.role === "Applicant" ? identityChecksFor(isSme) : [...REQUIRED_FOR_EVERYONE]
}

/**
 * Every identity check still to run, for everyone on the application. A required check without a pass is due (a
 * failed one can run again once the details are fixed); an optional one runs only once, and none runs without a number.
 */
export function pendingIdentityChecks(
  loan: LoanDetail,
  session: IdentityCheckResult[],
  isSme: boolean,
): PendingCheck[] {
  const pending: PendingCheck[] = []
  for (const person of peopleOf(loan)) {
    for (const type of checksForPerson(person, isSme)) {
      if (!numberFor(type, person.record)) continue
      const result = personCheck(type, person.record, session, loan.updated_at)
      if (result?.status === "passed") continue
      if (OPTIONAL_CHECKS.includes(type) && result) continue
      pending.push({ type, person })
    }
  }
  return pending
}

/** True for a check that holds the application back until it passes. */
export function isRequiredCheck(type: LoanIdentityCheckType) {
  return !OPTIONAL_CHECKS.includes(type)
}

/** How many of the next of kin's and guarantors' BVN and NIN checks failed. The applicant's show on their own cards. */
export function failedOtherPeople(loan: LoanDetail, session: IdentityCheckResult[]): number {
  let failed = 0
  for (const person of peopleOf(loan).filter((candidate) => candidate.role !== "Applicant")) {
    for (const type of REQUIRED_FOR_EVERYONE) {
      if (personCheck(type, person.record, session, loan.updated_at)?.status === "failed") failed += 1
    }
  }
  return failed
}
