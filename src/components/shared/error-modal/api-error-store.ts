import { create } from "zustand"
import { getApiErrorDetails, type ApiErrorDetails } from "@/lib/api/errors"
import { tokenStorage } from "@/lib/token-storage"

interface ApiErrorState {
  open: boolean
  /** Kept after closing so the text doesn't vanish while the modal fades out. */
  details: ApiErrorDetails | null
  /** Re-runs whatever failed; adds "Try again" to the modal when set. */
  retry: (() => void) | null
  show: (error: unknown, retry?: () => void) => void
  close: () => void
}

/** Drives the one app-wide error modal. React Query reports failed requests here (see lib/query-client). */
export const useApiErrorStore = create<ApiErrorState>((set) => ({
  open: false,
  details: null,
  retry: null,
  show: (error, retry) => {
    const details = getApiErrorDetails(error)
    // A 401 with no refresh token left means lib/axios is already sending them to sign in.
    if (details.sessionExpired && !hasRefreshToken()) return
    // Only offer "Try again" when the failure might be temporary.
    set({ open: true, details, retry: details.retryable ? (retry ?? null) : null })
  },
  close: () => set({ open: false, retry: null }),
}))

function hasRefreshToken() {
  try {
    return !!tokenStorage.getTokens()?.refresh
  } catch {
    return false
  }
}

/** For code outside React, or a component that wants to report an error it caught. */
export function showApiError(error: unknown, retry?: () => void) {
  useApiErrorStore.getState().show(error, retry)
}
