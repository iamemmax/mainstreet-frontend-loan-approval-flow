import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { accountVerificationResponseSchema } from "@/features/api/schemas/account-verification/account-verification.schema"
import type {
  AccountVerification,
  AccountVerificationInput,
  AccountVerificationResponse,
} from "@/features/api/types/account-verification/account-verification.types"

/** POST /api/v1/account-verification/: the applicant behind a bank account, to prefill an application. */
export async function verifyAccountRequest(input: AccountVerificationInput): Promise<AccountVerification> {
  const { data } = await adminAxios.post<AccountVerificationResponse>("/api/v1/account-verification/", input)
  return accountVerificationResponseSchema.parse(data).data
}

/** Looks up an account number. The applicant step shows a failure itself, beside the field. */
export function useVerifyAccount() {
  return useMutation({
    mutationFn: verifyAccountRequest,
    meta: { handlesOwnErrors: true },
  })
}
