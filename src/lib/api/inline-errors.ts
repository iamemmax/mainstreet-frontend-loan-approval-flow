/*
 * While a dialog shows its request's failure itself (the PIN modal), the global error modal stays shut for it.
 * Only one such dialog is open at a time, so a counter is enough.
 */
let inlineRequests = 0

/** Runs `request`, telling the global error handler its failure is shown in place. */
export async function withInlineErrors<T>(request: () => Promise<T>): Promise<T> {
  inlineRequests += 1
  try {
    return await request()
  } finally {
    inlineRequests -= 1
  }
}

/** True while a request whose failure is shown in place is running. */
export function isShowingErrorsInline(): boolean {
  return inlineRequests > 0
}
