import { AxiosError, AxiosHeaders } from "axios"
import { adminAxios } from "@/lib/axios"
import {
  UPLOAD_UNAVAILABLE_MESSAGES,
  UploadsUnavailableError,
  uploadLoanFile,
} from "@/features/api/uploads/upload-file"

jest.mock("@/lib/axios", () => ({ adminAxios: { post: jest.fn() } }))

const post = adminAxios.post as jest.Mock

/** The API's own error body. */
const apiBody = (status: number) => ({
  status: "failed",
  response_code: status,
  message: "File uploads are not configured.",
  data: null,
})

/** An axios error with this HTTP status and body, as the API client throws it. */
function httpError(status: number, data: unknown) {
  const config = { headers: new AxiosHeaders() }
  return new AxiosError("Request failed", "ERR_BAD_RESPONSE", config, null, {
    status,
    statusText: "",
    headers: {},
    config,
    data,
  })
}

const FILE = new File(["%PDF-1.4"], "statement.pdf", { type: "application/pdf" })

describe("uploadLoanFile", () => {
  afterEach(() => post.mockReset())

  it("says storage isn't set up when the API itself answers 503", async () => {
    // The API only accepts files it issued an upload for, so there's nothing to stand in for the file.
    post.mockRejectedValue(httpError(503, apiBody(503)))
    const upload = uploadLoanFile(FILE, "STATEMENT", jest.fn())
    await expect(upload).rejects.toBeInstanceOf(UploadsUnavailableError)
    await expect(upload).rejects.toThrow(UPLOAD_UNAVAILABLE_MESSAGES.notConfigured)
  })

  it("says the server is busy when the hosting answers 503 before the API does", async () => {
    post.mockRejectedValue(httpError(503, "<html>Service Unavailable</html>"))
    await expect(uploadLoanFile(FILE, "STATEMENT", jest.fn())).rejects.toThrow(UPLOAD_UNAVAILABLE_MESSAGES.serverBusy)
  })

  it("passes any other failure on", async () => {
    post.mockRejectedValue(httpError(400, apiBody(400)))
    await expect(uploadLoanFile(FILE, "STATEMENT", jest.fn())).rejects.toThrow("Request failed")
  })
})

describe("upload URL fields", () => {
  it("accepts Cloudinary's signed fields, sending a numeric timestamp as text", async () => {
    const { uploadUrlSchema } = await import("@/features/api/schemas/uploads/uploads.schema")
    const parsed = uploadUrlSchema.parse({
      url: "https://api.cloudinary.com/v1_1/loan-approval/image/upload",
      fields: { public_id: "uploads/x/statement/abc", timestamp: 1795075200, type: "authenticated", signature: "bfd0" },
      expires_at: "2026-11-18T10:00:00+01:00",
      file: {
        cloud_name: "loan-approval",
        resource_type: "image",
        key: "uploads/x",
        file_name: "s.pdf",
        content_type: "application/pdf",
        size: 10,
      },
    })
    expect(parsed.fields.timestamp).toBe("1795075200")
    // The stored file is sent back without cloud_name and resource_type.
    expect(parsed.file).not.toHaveProperty("cloud_name")
  })
})
