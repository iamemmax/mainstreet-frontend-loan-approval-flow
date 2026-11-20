import type { z } from "zod"
import type {
  accountVerificationInputSchema,
  accountVerificationResponseSchema,
  accountVerificationSchema,
} from "../../schemas/account-verification/account-verification.schema"

export type AccountVerificationInput = z.infer<typeof accountVerificationInputSchema>
export type AccountVerification = z.infer<typeof accountVerificationSchema>

export type AccountVerificationResponse = z.infer<typeof accountVerificationResponseSchema>
