import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query"
import { getApiErrorDetails } from "./api/errors"

/** What a query or mutation can say about itself through `meta`. */
interface RequestMeta extends Record<string, unknown> {
  /** It shows its own failure (a form's field errors, a confirm dialog), so the global error modal stays shut. */
  handlesOwnErrors?: boolean
}

declare module "@tanstack/react-query" {
  interface Register {
    queryMeta: RequestMeta
    mutationMeta: RequestMeta
  }
}

/** Stand-in backend errors a form already shows next to the field. */
const INLINE_CODES = new Set(["invalid_pin", "invalid_password"])

type ReportError = (error: unknown, retry?: () => void) => void

/**
 * Failed requests are reported through `onError` (the global error modal) unless they set
 * `meta: { handlesOwnErrors: true }`:
 * - every failed mutation;
 * - a failed refresh of data already on screen, with a retry. A first load that fails isn't reported: the page
 *   shows its own error state with "Try again" in place of the data.
 */
export function makeQueryClient({ onError }: { onError?: ReportError } = {}) {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (query.meta?.handlesOwnErrors) return
        if (query.state.data === undefined) return
        onError?.(error, () => void query.fetch())
      },
    }),
    mutationCache: new MutationCache({
      onError: (error, _vars, _ctx, mutation) => {
        if (mutation.meta?.handlesOwnErrors) return
        if (INLINE_CODES.has(getApiErrorDetails(error).code)) return
        onError?.(error)
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        // Only failures that might pass on their own are retried: a dropped connection or a server error.
        retry: (count, error) => getApiErrorDetails(error).retryable && count < 2,
      },
      mutations: { retry: false },
    },
  })
}
