import { z } from "zod"
import { responseFields } from "../common/response.schema"

/** POST /account-verification/ */
export const accountVerificationInputSchema = z.object({
  /** The applicant's 10-digit NUBAN. */
  account_number: z.string().regex(/^\d{10}$/, "Account number must be 10 digits"),
})

/**
 * The applicant behind an account (AccountVerificationOut), named like `loan_applicant` so it can prefill it.
 * Identity numbers come in full.
 */
export const accountVerificationSchema = z.object({
  first_name: z.string(),
  /** Empty when none; read leniently while older API builds leave it out. */
  middle_name: z.string().default(""),
  last_name: z.string(),
  email: z.string(),
  phone: z.string(),
  /** ISO date. */
  date_of_birth: z.string(),
  address: z.string(),
  id_number: z.string(),
  /** Empty when none. */
  drivers_license_number: z.string().default(""),
  account_name: z.string(),
  account_number: z.string(),
  bvn: z.string(),
  nin: z.string(),
  sector_id: z.string().nullable(),
  type_of_work_id: z.string().nullable(),
  rc_number: z.string(),
  tin_number: z.string(),
  years_in_operation: z.number().int(),
  state: z.string(),
  registered_address: z.string(),
  business_address: z.string(),
})

export const accountVerificationResponseSchema = z.object({ ...responseFields, data: accountVerificationSchema })
