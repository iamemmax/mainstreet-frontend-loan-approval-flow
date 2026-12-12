import type { z } from "zod"
import type {
  bvnVerificationInputSchema,
  cacVerificationInputSchema,
  driversLicenseVerificationInputSchema,
  identitySchema,
  identityTypeSchema,
  identityVerificationResponseSchema,
  identityVerificationSchema,
  ninVerificationInputSchema,
} from "../../schemas/identities/identities.schema"

export type IdentityType = z.infer<typeof identityTypeSchema>

export type Identity = z.infer<typeof identitySchema>

export type IdentityVerification = z.infer<typeof identityVerificationSchema>

export type IdentityVerificationResponse = z.infer<typeof identityVerificationResponseSchema>

export type BvnVerificationInput = z.infer<typeof bvnVerificationInputSchema>

export type NinVerificationInput = z.infer<typeof ninVerificationInputSchema>

export type CacVerificationInput = z.infer<typeof cacVerificationInputSchema>

export type DriversLicenseVerificationInput = z.infer<typeof driversLicenseVerificationInputSchema>
