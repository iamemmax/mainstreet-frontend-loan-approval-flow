import type { z } from "zod"
import type {
  fileOutSchema,
  storedFileSchema,
  uploadPurposeSchema,
  uploadUrlInputSchema,
  uploadUrlResponseSchema,
  uploadUrlSchema,
} from "../../schemas/uploads/uploads.schema"

export type UploadPurpose = z.infer<typeof uploadPurposeSchema>
export type UploadUrlInput = z.infer<typeof uploadUrlInputSchema>
export type UploadUrl = z.infer<typeof uploadUrlSchema>
export type StoredFile = z.infer<typeof storedFileSchema>

export type UploadUrlResponse = z.infer<typeof uploadUrlResponseSchema>
export type FileOut = z.infer<typeof fileOutSchema>
