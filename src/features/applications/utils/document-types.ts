/**
 * The kinds of supporting document an application takes. The API has no type field, so the type is saved at the
 * start of the document's description ("Utility bill: March 2026") and read back from it.
 */
export const DOCUMENT_TYPES = [
  "Means of identification",
  "Passport photograph",
  "Utility bill",
  "Payslip",
  "Employment letter",
  "CAC certificate",
  "Memorandum and articles",
  "Tenancy agreement",
  "Guarantor's form",
  "Other",
] as const

export type DocumentType = (typeof DOCUMENT_TYPES)[number]

/** The description the API stores: the type, then the note when there is one. "Other" is just the note. */
export function toDescription(type: DocumentType, note: string): string {
  const trimmed = note.trim()
  if (type === "Other") return trimmed
  return trimmed ? `${type}: ${trimmed}` : type
}

/** A stored description split back into its type and note; one that names no known type is "Other". */
export function fromDescription(description: string): { type: DocumentType; note: string } {
  const trimmed = description.trim()
  for (const type of DOCUMENT_TYPES) {
    if (type === "Other") continue
    if (trimmed === type) return { type, note: "" }
    if (trimmed.startsWith(`${type}: `)) return { type, note: trimmed.slice(type.length + 2) }
  }
  return { type: "Other", note: trimmed }
}
