import type { z } from "zod"
import type {
  fileOutSchema,
  storedFileSchema,
  uploadUrlResponseSchema,
  uploadUrlSchema,
} from "../../schemas/uploads/uploads.schema"
import type { UPLOAD_PURPOSES } from "../../schemas/uploads/uploads.schema"

export type UploadPurpose = (typeof UPLOAD_PURPOSES)[number]

/** POST /uploads/ (UploadUrlInRequest). */
export interface UploadUrlInput {
  purpose: UploadPurpose
  /** At most 255 characters. */
  file_name: string
  /** MIME type; must be one of the purpose's UPLOAD_CONTENT_TYPES. */
  content_type: string
  /** Bytes. The upload must be exactly this size. */
  size: number
}

export type UploadUrl = z.infer<typeof uploadUrlSchema>

export type StoredFile = z.infer<typeof storedFileSchema>

export type UploadUrlResponse = z.infer<typeof uploadUrlResponseSchema>

export type FileOut = z.infer<typeof fileOutSchema>
