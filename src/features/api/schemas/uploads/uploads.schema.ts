import { z } from "zod"
import { responseFields } from "../common/response.schema"

export const UPLOAD_PURPOSES = ["STATEMENT", "COLLATERAL_DOCUMENT", "DOCUMENT", "OFFER_TEMPLATE"] as const
/** The file types the storage accepts for each purpose (MIME types). */
export const UPLOAD_CONTENT_TYPES: Record<(typeof UPLOAD_PURPOSES)[number], string[]> = {
  // The API also takes CSV and Excel statements; the bank wants PDFs only, as issued by the bank.
  STATEMENT: ["application/pdf"],
  COLLATERAL_DOCUMENT: ["application/pdf", "image/jpeg", "image/png"],
  DOCUMENT: ["application/pdf", "image/jpeg", "image/png"],
  OFFER_TEMPLATE: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "image/jpeg",
    "image/png",
  ],
}

/** A file in storage, as it's sent in a loan application (FileInRequest). */
export const storedFileSchema = z.object({
  /** Object key in the bucket. */
  key: z.string(),
  file_name: z.string(),
  content_type: z.string(),
  /** Bytes. */
  size: z.number().int(),
})

/**
 * A stored file as the API returns it on an application. `url` is a signed, short-lived link to open it; Cloudinary
 * files are private, so without one there's no way to show them. Never sent back: it expires.
 */
export const fileOutSchema = storedFileSchema.extend({ url: z.string().nullable().optional() })

/** Where and how to send one file (UploadUrlOut): a signed POST to the storage (Cloudinary). */
export const uploadUrlSchema = z.object({
  /** POST the file here as multipart/form-data: every `fields` entry first, then `file`. */
  url: z.string(),
  /** Signed form fields (for Cloudinary: public_id, timestamp, signature…). Numbers are sent as text. */
  fields: z.record(z.string(), z.union([z.string(), z.number()]).transform(String)),
  /** ISO date-time; the upload must start before it. */
  expires_at: z.string(),
  /** The stored file to send back in the loan application. `bucket` is dropped when parsing. */
  file: storedFileSchema,
})

/** POST /uploads/ */
export const uploadUrlResponseSchema = z.object({ ...responseFields, data: uploadUrlSchema })
