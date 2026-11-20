import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { identityVerificationResponseSchema } from "@/features/api/schemas/identities/identities.schema"
import type {
  NinVerificationInput,
  IdentityVerification,
  IdentityVerificationResponse,
} from "@/features/api/types/identities/identities.types"

/**
 * POST /api/v1/identities/verify/nin/: verifies a NIN with the identity service. A number verified before comes back from storage
 * (`from_service` false). 400 when the service can't verify it; 503 when the service is unavailable.
 */
export async function verifyNinRequest(input: NinVerificationInput): Promise<IdentityVerification> {
  const { data } = await adminAxios.post<IdentityVerificationResponse>("/api/v1/identities/verify/nin/", input)
  return identityVerificationResponseSchema.parse(data).data
}

/** Verifies a NIN. The form shows a failure itself, beside the field. */
export function useVerifyNin() {
  return useMutation({
    mutationFn: verifyNinRequest,
    meta: { handlesOwnErrors: true },
  })
}
