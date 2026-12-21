import Axios, { isAxiosError } from "axios"

import { adminAxios } from "@/lib/axios"
import { uploadUrlResponseSchema } from "@/features/api/schemas/uploads/uploads.schema"
import type {
  StoredFile,
  UploadPurpose,
  UploadUrl,
  UploadUrlInput,
  UploadUrlResponse,
} from "@/features/api/types/uploads/uploads.types"

/**
 * POST /api/v1/uploads/: where to send one file of a loan application. Relationship officers, credit analysts, MCC
 * and the credit admin (offer letters, purpose OFFER_TEMPLATE).
 */
export async function requestUploadUrlRequest(input: UploadUrlInput): Promise<UploadUrl> {
  const { data } = await adminAxios.post<UploadUrlResponse>("/api/v1/uploads/", input)
  return uploadUrlResponseSchema.parse(data).data
}

/** The API's answer when no file storage is set up yet; the hosting answers the same while the server wakes up. */
const UNAVAILABLE = 503

/** Why uploads can't happen right now, in words the officer can act on. */
export const UPLOAD_UNAVAILABLE_MESSAGES = {
  /** The API itself said so: its file storage settings are missing. Only the backend team can fix it. */
  notConfigured: "File storage isn't set up on the server yet. Ask your system administrator to turn on uploads.",
  /** The hosting answered before the API did: the server is starting up or overloaded. */
  serverBusy: "The server is starting up or busy. Try again in a minute.",
}

/**
 * Thrown when a file can't be uploaded because the server can't take uploads. The API only accepts files it
 * issued an upload for, so there's nothing to stand in for the file.
 */
export class UploadsUnavailableError extends Error {
  /** True when the API said its storage isn't set up; false when the server didn't answer in time. */
  readonly notConfigured: boolean

  constructor(notConfigured: boolean) {
    super(notConfigured ? UPLOAD_UNAVAILABLE_MESSAGES.notConfigured : UPLOAD_UNAVAILABLE_MESSAGES.serverBusy)
    this.name = "UploadsUnavailableError"
    this.notConfigured = notConfigured
  }
}

/** The API answers in its own JSON shape; the hosting's "unavailable" page doesn't. */
function isApiAnswer(data: unknown) {
  return typeof data === "object" && data !== null && "response_code" in data
}

/**
 * Uploads one file for a loan application: asks the API where to put it, then sends it straight to the storage,
 * reporting progress 0–100. Resolves with the stored file to put in the application. Rejects with
 * `UploadsUnavailableError` while the server can't take uploads.
 */
export async function uploadLoanFile(
  file: File,
  purpose: UploadPurpose,
  onProgress: (percent: number) => void,
): Promise<StoredFile> {
  let target: UploadUrl
  try {
    target = await requestUploadUrlRequest({
      purpose,
      file_name: file.name,
      content_type: file.type,
      size: file.size,
    })
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === UNAVAILABLE) {
      throw new UploadsUnavailableError(isApiAnswer(error.response.data))
    }
    throw error
  }
  // The storage wants every field first and the file last.
  const body = new FormData()
  for (const [name, value] of Object.entries(target.fields)) body.append(name, value)
  body.append("file", file)
  // A plain request: the storage must not get our API token.
  await Axios.post(target.url, body, {
    onUploadProgress: (event) => onProgress(event.total ? Math.round((event.loaded / event.total) * 100) : 0),
  })
  return target.file
}
