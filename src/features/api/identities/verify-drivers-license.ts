import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { identityVerificationResponseSchema } from "@/features/api/schemas/identities/identities.schema"
import type {
  DriversLicenseVerificationInput,
  IdentityVerification,
  IdentityVerificationResponse,
} from "@/features/api/types/identities/identities.types"

/**
 * POST /api/v1/identities/verify/drivers-license/: verifies a driver's licence against its holder's name with
 * the identity service. A number verified before comes back from storage (`from_service` false). 400 when the service can't verify it; 503 when the service is unavailable.
 */
export async function verifyDriversLicenseRequest(
  input: DriversLicenseVerificationInput,
): Promise<IdentityVerification> {
  const { data } = await adminAxios.post<IdentityVerificationResponse>(
    "/api/v1/identities/verify/drivers-license/",
    input,
  )
  return identityVerificationResponseSchema.parse(data).data
}

/** Verifies a driver's licence. The form shows a failure itself, beside the field. */
export function useVerifyDriversLicense() {
  return useMutation({
    mutationFn: verifyDriversLicenseRequest,
    meta: { handlesOwnErrors: true },
  })
}
