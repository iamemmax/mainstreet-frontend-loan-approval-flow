import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { identityVerificationResponseSchema } from "@/features/api/schemas/identities/identities.schema"
import type {
  CacVerificationInput,
  IdentityVerification,
  IdentityVerificationResponse,
} from "@/features/api/types/identities/identities.types"

/**
 * POST /api/v1/identities/verify/cac/: verifies a company's CAC registration (RC number and name) with the
 * identity service. A number verified before comes back from storage (`from_service` false). 400 when the service can't verify it; 503 when the service is unavailable.
 */
export async function verifyCacRequest(input: CacVerificationInput): Promise<IdentityVerification> {
  const { data } = await adminAxios.post<IdentityVerificationResponse>("/api/v1/identities/verify/cac/", input)
  return identityVerificationResponseSchema.parse(data).data
}

/** Verifies a CAC registration. The form shows a failure itself, beside the field. */
export function useVerifyCac() {
  return useMutation({
    mutationFn: verifyCacRequest,
    meta: { handlesOwnErrors: true },
  })
}
