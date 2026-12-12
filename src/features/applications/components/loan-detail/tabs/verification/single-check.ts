import type { LoanDetail, LoanIdentityCheckType } from "@/features/api/types/loans/loans.types"
import type { VerificationResult } from "../../../../types"
import { CHECK_LABELS } from "../../../detail/constants"
import { IDENTITY_CHECK, numberFor, peopleOf, type ApplicationPerson } from "./identity-checks"
import type { CheckKind } from "./loan-checks"
import type { SingleCheck } from "./run-one-check"

/** The applicant's identity check behind each identity card. */
const IDENTITY_TYPE: Partial<Record<CheckKind, LoanIdentityCheckType>> = {
  bvn: "BVN",
  nin: "NIN",
  cac: "CAC",
  drivers_license: "DRIVERS_LICENSE",
}

/**
 * What a check card can run on its own, or null: an identity check with the applicant's number that hasn't passed, so
 * it can run again after a failure. The statement isn't run here; the API reads it.
 */
export function singleCheckFor(
  kind: CheckKind,
  loan: LoanDetail,
  results: Map<CheckKind, VerificationResult>,
): SingleCheck | null {
  const type = IDENTITY_TYPE[kind]
  if (!type || results.get(kind)?.status === "passed") return null
  const label = CHECK_LABELS[kind].name
  const [applicant] = peopleOf(loan)
  if (!numberFor(type, applicant.record)) return null
  return { label, identity: { type, person: applicant } }
}

/** One person's identity check to run on its own, e.g. "Guarantor 1's NIN". Null without a number. */
export function personSingleCheck(type: LoanIdentityCheckType, person: ApplicationPerson): SingleCheck | null {
  if (!numberFor(type, person.record)) return null
  return { label: `${person.role}'s ${IDENTITY_CHECK[type].label}`, identity: { type, person } }
}
