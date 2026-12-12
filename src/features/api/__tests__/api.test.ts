import { AxiosError, AxiosHeaders, type AxiosResponse } from "axios"
import { fetchUsersRequest } from "@/features/api/users/list-users"
import { staffUserPageResponseSchema } from "@/features/api/schemas/users/users.schema"
import { cursorFrom } from "@/features/api/shared/params"
import { adminAxios } from "@/lib/axios"
import { ApiError, getApiErrorDetails } from "@/lib/api/errors"

jest.mock("@/lib/axios", () => ({ adminAxios: { get: jest.fn() }, adminTokenlessAxios: { post: jest.fn() } }))

/** An axios error carrying the given status and body, as the API sends it. */
function httpError(status: number, data: unknown) {
  const response = { status, data, statusText: "", headers: {}, config: { headers: new AxiosHeaders() } }
  return new AxiosError("Request failed", undefined, undefined, undefined, response as AxiosResponse)
}

const envelope = (data: unknown) => ({ status: "success", response_code: 200, message: "OK", data })

describe("getApiErrorDetails", () => {
  it("keeps the API's message and field errors", () => {
    const details = getApiErrorDetails(
      httpError(400, { status: "failed", response_code: 400, message: "email: Taken.", data: { email: ["Taken."] } }),
    )
    expect(details).toMatchObject({ status: 400, code: "validation", message: "email: Taken.", retryable: false })
    expect(details.fieldErrors).toEqual({ email: ["Taken."] })
  })

  it("names the common statuses and marks what's worth retrying", () => {
    const body = { status: "failed", response_code: 0, message: "No.", data: null }
    expect(getApiErrorDetails(httpError(403, body)).code).toBe("forbidden")
    expect(getApiErrorDetails(httpError(502, "<html>"))).toMatchObject({ code: "server_error", retryable: true })
    expect(getApiErrorDetails(new AxiosError("Network Error"))).toMatchObject({ code: "network", retryable: true })
  })

  it("tells the security PIN's errors apart, so the move dialog can answer them", () => {
    const failed = (status: number, message: string, data: unknown = null) =>
      getApiErrorDetails(httpError(status, { status: "failed", response_code: status, message, data }))
    expect(
      failed(400, "pin: The security PIN is wrong: 4 tries left.", {
        pin: ["The security PIN is wrong: 4 tries left."],
      }),
    ).toMatchObject({ code: "invalid_pin", message: "The security PIN is wrong: 4 tries left." })
    expect(failed(403, "Set your security PIN (POST /api/v1/auth/pin/) before advancing.").code).toBe("pin_not_set")
    expect(failed(403, "Your security PIN is locked after 5 wrong tries: set a new one.").code).toBe("pin_locked")
    expect(failed(403, "Only a branch manager can change it.").code).toBe("forbidden")
  })

  it("reads the stand-in backend's errors too", () => {
    expect(getApiErrorDetails(new ApiError(409, "conflict", "Changed."))).toMatchObject({
      status: 409,
      code: "conflict",
    })
  })
})

describe("response schemas", () => {
  it("give back a response's data", () => {
    const body = envelope({ count: 0, next: null, previous: null, results: [] })
    expect(staffUserPageResponseSchema.parse(body).data.count).toBe(0)
  })

  it("reject a response that doesn't match, without offering a retry", () => {
    const check = staffUserPageResponseSchema.safeParse(envelope({ count: "many" }))
    expect(check.success).toBe(false)
    expect(getApiErrorDetails(check.error)).toMatchObject({ code: "invalid_response", retryable: false })
  })
})

describe("request functions", () => {
  it("send filters without the empty ones and validate the page", async () => {
    const get = adminAxios.get as jest.Mock
    get.mockResolvedValue({ data: envelope({ count: 0, next: null, previous: null, results: [] }) })
    await expect(fetchUsersRequest({ page: 1, search: "", role: ["CREDIT_ANALYST"] })).resolves.toMatchObject({
      count: 0,
    })
    expect(get).toHaveBeenCalledWith("/api/v1/users/", {
      params: { page: 1, role: ["CREDIT_ANALYST"] },
      paramsSerializer: { indexes: null },
    })
  })
})

describe("cursorFrom", () => {
  it("reads the cursor from a next link", () => {
    expect(cursorFrom("http://localhost:8000/api/v1/activity-logs/?cursor=cD0yMDI2")).toBe("cD0yMDI2")
    expect(cursorFrom(null)).toBeUndefined()
  })
})

describe("sign-in failures", () => {
  it("read as wrong details, not an ended session, when no token was sent", () => {
    const body = { status: "failed", response_code: 401, message: "Invalid email or password.", data: null }
    expect(getApiErrorDetails(httpError(401, body))).toMatchObject({
      code: "invalid_credentials",
      sessionExpired: false,
      message: "Invalid email or password.",
    })
  })

  it("read as an ended session when a token was sent", () => {
    const body = { status: "failed", response_code: 401, message: "Token expired.", data: null }
    const error = httpError(401, body)
    error.config = { headers: new AxiosHeaders({ Authorization: "Bearer old" }) }
    expect(getApiErrorDetails(error)).toMatchObject({ code: "unauthorized", sessionExpired: true })
  })
})
