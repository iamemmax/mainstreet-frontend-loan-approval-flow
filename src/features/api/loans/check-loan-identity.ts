import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { loanIdentityCheckResponseSchema } from "@/features/api/schemas/loans/loans.schema"
import type { LoanIdentityCheck, LoanIdentityCheckType } from "@/features/api/types/loans/loans.types"

/** Each check's path under /loans/{id}/verify/ and the field its number goes in. */
const CHECK_ENDPOINT: Record<LoanIdentityCheckType, { path: string; field: string }> = {
  BVN: { path: "bvn", field: "bvn_number" },
  NIN: { path: "nin", field: "nin_number" },
  CAC: { path: "cac", field: "rc_number" },
  DRIVERS_LICENSE: { path: "drivers-license", field: "license_number" },
}

export interface CheckLoanIdentityInput {
  id: string
  type: LoanIdentityCheckType
  /** The person checked: the applicant's or a guarantor's `id` on the application. */
  personId: string
  /** That person's own number for this check: their BVN, NIN, RC number or driver's licence number. */
  number: string
}

/**
 * POST /api/v1/loans/{id}/verify/{bvn,nin,cac,drivers-license}/: at the identity check stage (BRANCH_MANAGER for retail, TEAM_LEAD for SME), that role checks one person's
 * name (the applicant or a guarantor) against an identity already verified with identities/verify/...
 * (404 if it isn't). The result is saved on that person (`bvn_verified` and so on) and comes back with 200 either way.
 * Every person's BVN and NIN must pass before the application can move to assessment.
 */
export async function checkLoanIdentityRequest({
  id,
  type,
  personId,
  number,
}: CheckLoanIdentityInput): Promise<LoanIdentityCheck> {
  const { path, field } = CHECK_ENDPOINT[type]
  const { data } = await adminAxios.post(`/api/v1/loans/${id}/verify/${path}/`, {
    person_id: personId,
    [field]: number,
  })
  return loanIdentityCheckResponseSchema.parse(data).data
}

/** Runs one identity check on an application. Failures go to the error modal. */
export function useCheckLoanIdentity() {
  return useMutation({ mutationFn: checkLoanIdentityRequest })
}
