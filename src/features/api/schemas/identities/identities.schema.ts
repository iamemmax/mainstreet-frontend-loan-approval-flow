import { z } from "zod"
import { responseFields } from "../common/response.schema"
import { userSummarySchema } from "../common/summary.schema"

export const IDENTITY_TYPES = ["BVN", "NIN", "CAC", "DRIVERS_LICENSE"] as const
export const identityTypeSchema = z.enum(IDENTITY_TYPES)

/** A verified identity, its number in full (IdentityOut). Fields the service didn't return are empty strings. */
export const identitySchema = z.object({
  id: z.string(),
  identity_type: identityTypeSchema,
  identity_type_label: z.string(),
  /** The number verified: BVN, NIN, RC number or licence number. */
  identifier: z.string(),
  /** The business name (CAC) or first and last name. */
  name: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  /** CAC only. */
  business_name: z.string(),
  /** As the service returned it; may not be ISO. */
  date_of_birth: z.string(),
  phone_number: z.string(),
  email: z.string(),
  /** Null when the service doesn't say. */
  is_watchlisted: z.boolean().nullable(),
  /** A CAC company's details as the service returned them, e.g. business_address. */
  details: z.record(z.string(), z.unknown()),
  verified_by: userSummarySchema.nullable(),
  /** ISO date-time. */
  verified_at: z.string(),
})

/** The answer to any identities/verify/... call. */
export const identityVerificationSchema = z.object({
  identity: identitySchema,
  /** False when it was verified before and the stored identity came back without calling the service. */
  from_service: z.boolean(),
})

export const identityVerificationResponseSchema = z.object({ ...responseFields, data: identityVerificationSchema })

/** POST /identities/verify/bvn/ */
export const bvnVerificationInputSchema = z.object({
  bvn_number: z.string().regex(/^\d{11}$/, "BVN must be 11 digits"),
})

/** POST /identities/verify/nin/ */
export const ninVerificationInputSchema = z.object({
  nin_number: z.string().regex(/^\d{11}$/, "NIN must be 11 digits"),
})

/** POST /identities/verify/cac/ */
export const cacVerificationInputSchema = z.object({
  rc_number: z.string().regex(/^[A-Za-z0-9]{1,20}$/, "Enter the RC number, letters and digits only"),
  company_name: z.string().trim().min(1, "Enter the company name"),
  /** The registration type; the API defaults to RC. */
  company_type: z.string().optional(),
})

/** POST /identities/verify/drivers-license/ */
export const driversLicenseVerificationInputSchema = z.object({
  license_number: z.string().regex(/^[A-Za-z0-9-]{5,30}$/, "5–30 letters or digits"),
  first_name: z.string().trim().min(1, "Enter the first name"),
  last_name: z.string().trim().min(1, "Enter the last name"),
})
