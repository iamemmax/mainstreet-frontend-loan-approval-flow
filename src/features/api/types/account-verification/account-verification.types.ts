import type { z } from "zod"
import type {
  accountVerificationResponseSchema,
  accountVerificationSchema,
} from "../../schemas/account-verification/account-verification.schema"

/** POST /account-verification/ */
export interface AccountVerificationInput {
  /** The applicant's 10-digit NUBAN. */
  account_number: string
}

export type AccountVerification = z.infer<typeof accountVerificationSchema>

export type AccountVerificationResponse = z.infer<typeof accountVerificationResponseSchema>
