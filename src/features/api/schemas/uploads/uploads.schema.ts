import { z } from "zod"
import { responseFields } from "../common/response.schema"

export const UPLOAD_PURPOSES = ["STATEMENT", "COLLATERAL_DOCUMENT", "DOCUMENT"] as const
export const uploadPurposeSchema = z.enum(UPLOAD_PURPOSES)

/** The file types the storage accepts for each purpose (MIME types). */
export const UPLOAD_CONTENT_TYPES: Record<(typeof UPLOAD_PURPOSES)[number], string[]> = {
  STATEMENT: [
    "application/pdf",
    "text/csv",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ],
  COLLATERAL_DOCUMENT: ["application/pdf", "image/jpeg", "image/png"],
  DOCUMENT: ["application/pdf", "image/jpeg", "image/png"],
}

/** POST /uploads/ (UploadUrlInRequest). */
export const uploadUrlInputSchema = z.object({
  purpose: uploadPurposeSchema,
  file_name: z.string().min(1).max(255),
  /** MIME type; must be one of the purpose's UPLOAD_CONTENT_TYPES. */
  content_type: z.string().min(1).max(100),
  /** Bytes. The upload must be exactly this size. */
  size: z.number().int().positive(),
})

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
