import Axios, { isAxiosError } from "axios"
import type { AxiosInstance, InternalAxiosRequestConfig } from "axios"

import { tokenStorage } from "@/lib/token-storage"

const MAINSTREET_LOAN_APPROVAL_FLOW_ADMIN_API_BASE_URL = process.env.NEXT_PUBLIC_MAINSTREET_API_BASE_URL as string

export const adminAxios = Axios.create({
  baseURL: MAINSTREET_LOAN_APPROVAL_FLOW_ADMIN_API_BASE_URL,
})
export const adminTokenlessAxios = Axios.create({
  baseURL: MAINSTREET_LOAN_APPROVAL_FLOW_ADMIN_API_BASE_URL,
})
// Same origin, forwarded to the agency banking API by the rewrite in
// next.config.ts, because that API doesn't allow cross-origin calls.
//
// No login token: that API has its own auth and rejects the admin API's
// ("Given token not valid for any token type"), so none is set here and a 401
// isn't treated as an expired dashboard session.
// Set NEXT_PUBLIC_AGENCY_BANKING_DIRECT=true once that API allows the
// dashboard's origins (CORS) to call it straight from the browser instead.
const AGENCY_BANKING_DIRECT = process.env.NEXT_PUBLIC_AGENCY_BANKING_DIRECT === "true"

export const agencyBankingAxios = Axios.create({
  baseURL: AGENCY_BANKING_DIRECT ? process.env.NEXT_PUBLIC_MONEYLOT_AGENCY_BANKING_API_BASE_URL : "/agency-banking",
})

// Through the rewrite, a path ending in "/" first gets a 308 from Next.js
// (it drops trailing slashes) and only then reaches the API. Sending it
// without the slash skips that hop; the rewrite adds it back for the API.
if (!AGENCY_BANKING_DIRECT)
  agencyBankingAxios.interceptors.request.use((config) => {
    if (config.url) config.url = config.url.replace(/\/+$/, "")
    return config
  })

export const setAxiosDefaultToken = (
  token: string,
  axiosInstance: AxiosInstance,
  // axios_Instance: AxiosInstance,
) => {
  axiosInstance.defaults.headers.common.Authorization = `Bearer ${token}`
  // axios_Instance.defaults.headers.common.Authorization = `Bearer ${token}`;
}

export const deleteAxiosDefaultToken = () => {
  delete adminAxios.defaults.headers.common.Authorization
}

// ---- Access token refresh ----
// When a request fails with 401 because the access token expired, swap the
// refresh token for a new pair, save it and replay the request. When that
// can't help (the refresh fails, there's no refresh token left because the
// session reached its time limit, or the replay is refused too) the session
// is over: clear it and send the user to log in.

const AUTH_PAGES = ["/login", "/new-account", "/set-password", "/forgot-password"]

/** Pages anyone can open: the landing page and the customer's offer link. Never sent to log in. */
const isPublicPage = (pathname: string) =>
  pathname === "/" || pathname.startsWith("/offer/") || AUTH_PAGES.some((page) => pathname.startsWith(page))

type RetriableRequest = InternalAxiosRequestConfig & { _retried?: boolean }

/** What POST /api/v1/auth/token/refresh/ returns: a new token pair. */
type TokenRefreshResponse = {
  data: { access: string; refresh: string }
}

// One refresh at a time; parallel 401s all wait on the same promise.
let refreshing: Promise<string> | null = null

async function refreshAccessToken(): Promise<string> {
  const refresh = tokenStorage.getTokens()?.refresh as string | undefined
  if (!refresh) throw new Error("No refresh token stored")

  const { data } = await adminTokenlessAxios.post<TokenRefreshResponse>("/api/v1/auth/token/refresh/", { refresh })
  const tokens = data.data
  tokenStorage.setToken(tokens.access)
  // The old refresh token is blacklisted, so the new one must replace it.
  tokenStorage.setTokens(tokens)
  setAxiosDefaultToken(tokens.access, adminAxios)
  return tokens.access
}

/** When a JWT expires, in ms; 0 when it can't be read. */
const expiresAt = (token: string) => {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")
    return (JSON.parse(atob(payload)) as { exp?: number }).exp ?? 0
  } catch {
    return 0
  }
}

/**
 * The access token, refreshed first when it's expired or about to be, for
 * what can't refresh on a 401 itself, e.g. opening a WebSocket. Null when
 * signed out or the refresh fails.
 */
export async function freshAccessToken(): Promise<string | null> {
  const token = tokenStorage.getToken() as string | null
  if (!token) return null
  if (expiresAt(token) * 1000 - Date.now() > 60_000) return token
  try {
    refreshing ??= refreshAccessToken().finally(() => {
      refreshing = null
    })
    return await refreshing
  } catch {
    return null
  }
}

/** Signs out on this device and goes to the login page (unless already on an auth page). */
export function endSession() {
  tokenStorage.clearToken()
  tokenStorage.clearAll()
  deleteAxiosDefaultToken()
  if (typeof window !== "undefined" && !isPublicPage(window.location.pathname)) {
    // Outside React there's no router, and a full reload also drops any
    // in-memory signed-in state.
    window.location.assign("/login")
  }
}

adminAxios.interceptors.response.use(undefined, async (error) => {
  const request = error.config as RetriableRequest | undefined

  if (!isAxiosError(error) || error.response?.status !== 401 || !request) return Promise.reject(error)

  // Already refreshed and still refused, or no refresh token left (signed
  // out, or the session reached its time limit): nothing more to try.
  if (request._retried || !tokenStorage.getTokens()?.refresh) {
    endSession()
    return Promise.reject(error)
  }

  request._retried = true
  try {
    refreshing ??= refreshAccessToken().finally(() => {
      refreshing = null
    })
    const access = await refreshing
    request.headers.Authorization = `Bearer ${access}`
    return adminAxios(request)
  } catch {
    endSession()
    // Surface the original 401 so callers' error handling still runs.
    return Promise.reject(error)
  }
})
