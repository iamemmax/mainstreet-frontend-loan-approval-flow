import { verifyBvnRequest } from "@/features/api/identities/verify-bvn"
import { verifyCacRequest } from "@/features/api/identities/verify-cac"
import { verifyDriversLicenseRequest } from "@/features/api/identities/verify-drivers-license"
import { verifyNinRequest } from "@/features/api/identities/verify-nin"
import {
  bvnVerificationInputSchema,
  cacVerificationInputSchema,
  driversLicenseVerificationInputSchema,
  IDENTITY_TYPES,
  ninVerificationInputSchema,
} from "@/features/api/schemas/identities/identities.schema"
import type { IdentityType, IdentityVerification } from "@/features/api/types/identities/identities.types"

/** One input on a lookup form, named as the API names it. */
export interface LookupField {
  name: string
  label: string
  placeholder?: string
  /** Digits only, never grouped: BVN and NIN are identifiers. */
  isDigits?: boolean
  maxLength?: number
}

/** One kind of lookup: its fields, how they're checked, and the API call that runs it. */
export interface Lookup {
  /** Short, for the picker: "BVN". */
  label: string
  /** What it is, in full. */
  title: string
  /** A few words under the label on the picker. */
  hint: string
  fields: LookupField[]
  /** The form's values checked with the API's own request schema; field messages on failure. */
  validate: (values: Record<string, string>) => Record<string, string> | null
  request: (values: Record<string, string>) => Promise<IdentityVerification>
  /** The number looked up, to label the result. */
  identifierOf: (values: Record<string, string>) => string
}

/** The first message for each field a schema rejects, or null when it accepts the values. */
function fieldMessages(
  result: { success: true } | { success: false; error: { issues: { path: PropertyKey[]; message: string }[] } },
) {
  if (result.success) return null
  const messages: Record<string, string> = {}
  for (const issue of result.error.issues) {
    const field = String(issue.path[0])
    messages[field] ??= issue.message
  }
  return messages
}

/** The lookups in the picker's order. */
export const LOOKUP_KINDS: readonly IdentityType[] = IDENTITY_TYPES

/** Every lookup the identity service offers. CAC also needs the company's name, a licence its holder's. */
export const LOOKUPS: Record<IdentityType, Lookup> = {
  BVN: {
    label: "BVN",
    title: "Bank Verification Number",
    hint: "11 digits",
    fields: [{ name: "bvn_number", label: "BVN", placeholder: "11 digits", isDigits: true, maxLength: 11 }],
    validate: (values) => fieldMessages(bvnVerificationInputSchema.safeParse(values)),
    request: (values) => verifyBvnRequest(bvnVerificationInputSchema.parse(values)),
    identifierOf: (values) => values.bvn_number,
  },
  NIN: {
    label: "NIN",
    title: "National Identification Number",
    hint: "11 digits",
    fields: [{ name: "nin_number", label: "NIN", placeholder: "11 digits", isDigits: true, maxLength: 11 }],
    validate: (values) => fieldMessages(ninVerificationInputSchema.safeParse(values)),
    request: (values) => verifyNinRequest(ninVerificationInputSchema.parse(values)),
    identifierOf: (values) => values.nin_number,
  },
  CAC: {
    label: "CAC",
    title: "CAC company registration",
    hint: "Company",
    fields: [
      { name: "rc_number", label: "RC number", placeholder: "e.g. RC1234567", maxLength: 20 },
      { name: "company_name", label: "Company name", placeholder: "As registered with CAC" },
    ],
    validate: (values) => fieldMessages(cacVerificationInputSchema.safeParse(values)),
    request: (values) => verifyCacRequest(cacVerificationInputSchema.parse(values)),
    identifierOf: (values) => values.rc_number.toUpperCase(),
  },
  DRIVERS_LICENSE: {
    label: "Licence",
    title: "Driver's licence",
    hint: "Driver's",
    fields: [
      { name: "license_number", label: "Licence number", placeholder: "e.g. ABC12345AA01", maxLength: 30 },
      { name: "first_name", label: "First name", placeholder: "As on the licence" },
      { name: "last_name", label: "Last name", placeholder: "As on the licence" },
    ],
    validate: (values) => fieldMessages(driversLicenseVerificationInputSchema.safeParse(values)),
    request: (values) => verifyDriversLicenseRequest(driversLicenseVerificationInputSchema.parse(values)),
    identifierOf: (values) => values.license_number.toUpperCase(),
  },
}

/** Empty values for a lookup's fields. */
export function emptyValues(kind: IdentityType): Record<string, string> {
  const values: Record<string, string> = {}
  for (const field of LOOKUPS[kind].fields) values[field.name] = ""
  return values
}

/** A date the service returned: "14 Mar 2017" when it's ISO, otherwise as given. */
export function readableDate(value: string): string {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return value
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
}

/** "business_address" → "Business address", for the extra details the service returns. */
export function detailLabel(key: string): string {
  const words = key.replace(/_/g, " ").trim()
  return words.charAt(0).toUpperCase() + words.slice(1).toLowerCase()
}

/** The service's extra details that read as text, e.g. a company's address; nested objects are left out. */
export function readableDetails(details: Record<string, unknown>): [string, string][] {
  const rows: [string, string][] = []
  for (const [key, value] of Object.entries(details)) {
    if (typeof value === "string" && value.trim()) rows.push([detailLabel(key), readableDate(value.trim())])
    if (typeof value === "number" || typeof value === "boolean") rows.push([detailLabel(key), String(value)])
  }
  return rows
}
