import { isAxiosError } from "axios"
import { z } from "zod"

/** An error the app raises itself: from the stand-in backend, or when a response can't be read. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message)
    this.name = "ApiError"
  }
}

export function isApiError(e: unknown): e is ApiError {
  return e instanceof ApiError
}

/** What every part of the app needs to know about a failed request, whichever way it failed. */
export interface ApiErrorDetails {
  /** HTTP status; 0 when the server was never reached or the response couldn't be read. */
  status: number
  /** e.g. "validation", "unauthorized", "network", or a stand-in code such as "invalid_pin". */
  code: string
  /** Plain words to show the user. */
  message: string
  /** Each field's messages, from a 400: { email: ["A user with this email already exists."] }. */
  fieldErrors: Record<string, string[]> | null
  /** Trying again might work: the connection dropped or the server failed. */
  retryable: boolean
  /** The sign-in has ended (401). */
  sessionExpired: boolean
}

/** HTTP status → the code forms and the error modal look for. */
const STATUS_CODES: Record<number, string> = {
  400: "validation",
  401: "unauthorized",
  403: "forbidden",
  404: "not_found",
}

/** The API's error body: { status, response_code, message, data }. */
const errorBodySchema = z.object({ message: z.string(), data: z.unknown().nullish() })
const fieldErrorsSchema = z.record(z.string(), z.array(z.string()))

function codeForStatus(status: number) {
  if (STATUS_CODES[status]) return STATUS_CODES[status]
  if (status >= 500) return "server_error"
  return "http_error"
}

/**
 * The security PIN's own codes, so a form can answer them in place: a wrong PIN (400 on `pin`), none set yet, or
 * locked after 5 wrong tries (both 403). The API has no code for the 403s, so they're told apart by the message.
 */
function pinCode(status: number, message: string, fieldErrors: Record<string, string[]> | null): string | null {
  if (status === 400 && fieldErrors?.pin) return "invalid_pin"
  if (status !== 403 || !/security PIN/i.test(message)) return null
  return /locked/i.test(message) ? "pin_locked" : "pin_not_set"
}

function detailsFrom(status: number, code: string, message: string, extra: unknown): ApiErrorDetails {
  const fieldErrors = fieldErrorsSchema.safeParse(extra)
  return {
    status,
    code,
    message,
    fieldErrors: status === 400 && fieldErrors.success ? fieldErrors.data : null,
    retryable: status === 0 || status >= 500,
    sessionExpired: status === 401,
  }
}

/** Reads any thrown error (axios, the stand-in backend, or anything else) into one shape. */
export function getApiErrorDetails(error: unknown): ApiErrorDetails {
  if (isApiError(error)) return detailsFrom(error.status, error.code, error.message, error.details)
  // The response arrived but doesn't match its schema; reading it again won't help.
  if (error instanceof z.ZodError) {
    // Says which field didn't match, so a change on the API side is quick to find.
    if (process.env.NODE_ENV !== "production") console.error("Response didn't match its schema:", error.issues)
    const message = "The server sent a response we couldn't read. Please try again later."
    return { ...detailsFrom(0, "invalid_response", message, null), retryable: false }
  }
  if (isAxiosError(error)) {
    if (!error.response) {
      return detailsFrom(0, "network", "Couldn't reach the server. Check your connection and try again.", null)
    }
    const { status, data } = error.response
    const body = errorBodySchema.safeParse(data)
    const message = body.success ? body.data.message : "Something went wrong on our side. Please try again."
    const details = detailsFrom(status, codeForStatus(status), message, body.success ? body.data.data : null)
    const pin = pinCode(status, message, details.fieldErrors)
    if (pin) return { ...details, code: pin, message: details.fieldErrors?.pin?.[0] ?? message }
    // A 401 only means the session ended when a token was sent; without one (signing in) the details were wrong.
    if (status === 401 && !error.config?.headers?.Authorization) {
      return { ...details, code: "invalid_credentials", sessionExpired: false }
    }
    return details
  }
  const message = error instanceof Error && error.message ? error.message : "Something went wrong. Please try again."
  return { ...detailsFrom(0, "unknown", message, null), retryable: false }
}

export function errorMessage(e: unknown): string {
  return getApiErrorDetails(e).message
}
