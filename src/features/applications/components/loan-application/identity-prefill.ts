import { format, isValid, parse } from "date-fns"
import type { Identity } from "@/features/api/types/identities/identities.types"

/** Formats the identity service may send a date of birth in, after ISO. */
const DATE_FORMATS = ["dd-MMM-yyyy", "dd/MM/yyyy", "dd-MM-yyyy", "d MMM yyyy"]

/** A date of birth as the form's date input takes it (yyyy-MM-dd); blank when it can't be read. */
export function toIsoDate(value: string): string {
  const trimmed = value.trim()
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return trimmed.slice(0, 10)
  for (const pattern of DATE_FORMATS) {
    const date = parse(trimmed, pattern, new Date())
    if (isValid(date)) return format(date, "yyyy-MM-dd")
  }
  return ""
}

/** A Nigerian phone number as 11 local digits: "+2348031234567" → "08031234567". Other numbers keep their digits. */
export function toLocalPhone(value: string): string {
  const digits = value.replace(/\D/g, "")
  if (digits.length === 13 && digits.startsWith("234")) return `0${digits.slice(3)}`
  return digits
}

/**
 * The middle name from the record's full name: the words that aren't the first or last name.
 * "Chinedu Ifeanyi Okafor" with first "Chinedu" and last "Okafor" → "Ifeanyi".
 */
export function middleNameOf(identity: Identity): string {
  const known = new Set([identity.first_name, identity.last_name].map((name) => name.trim().toLowerCase()))
  return identity.name
    .split(/\s+/)
    .filter((word) => word && !known.has(word.toLowerCase()))
    .join(" ")
}

/**
 * What a verified person's identity can fill in on the form. Empty values are left out, so they don't clear a field;
 * the middle name is always set, so verifying a different BVN can't leave the last one's behind.
 */
export function personPrefill(identity: Identity) {
  const values = {
    first_name: identity.first_name,
    last_name: identity.last_name,
    date_of_birth: toIsoDate(identity.date_of_birth),
    phone: toLocalPhone(identity.phone_number),
    email: identity.email,
  }
  const filled = Object.fromEntries(Object.entries(values).filter(([, value]) => value !== "")) as Partial<
    typeof values
  >
  return { ...filled, middle_name: middleNameOf(identity) }
}

/** The registered address a CAC record gives, if any. */
export function cacAddress(identity: Identity): string {
  const address = identity.details.business_address
  return typeof address === "string" ? address : ""
}

/** "Verified: Azubike Okafor", with a warning when the service flags a watchlist match. */
export function verifiedHint(identity: Identity): { text: string; invalid?: boolean } {
  if (identity.is_watchlisted)
    return { text: `${identity.name} is on a watchlist. Check before going on.`, invalid: true }
  return { text: `Verified: ${identity.name}` }
}
