const TOKEN_STORAGE_PREFIX = "MAINSTREET_LOAN_APPROVAL_FLOW_DASHBOARD_"
const SESSION_EXPIRES_KEY = `${TOKEN_STORAGE_PREFIX}SESSION_EXPIRES_AT`
const LEGACY_SAVED_CREDENTIALS_KEY = `${TOKEN_STORAGE_PREFIX}SAVED_LOGIN_CREDENTIALS`

/** How long a sign-in lasts: "Remember for 30 days", or a working day. */
export const REMEMBERED_SESSION_MS = 30 * 24 * 60 * 60 * 1000
export const SESSION_MS = 12 * 60 * 60 * 1000

/** Past the end time the sign-in chose: the stored tokens no longer count. */
const isSessionExpired = () => {
  const expiresAt = Number(window.localStorage.getItem(SESSION_EXPIRES_KEY))
  return !!expiresAt && Date.now() > expiresAt
}

const dropSession = () => {
  window.localStorage.removeItem(`${TOKEN_STORAGE_PREFIX}TOKEN`)
  window.localStorage.removeItem(`${TOKEN_STORAGE_PREFIX}TOKENS`)
  window.localStorage.removeItem(SESSION_EXPIRES_KEY)
}

export const tokenStorage = {
  getToken: () => {
    if (isSessionExpired()) {
      dropSession()
      return null
    }
    return JSON.parse(window.localStorage.getItem(`${TOKEN_STORAGE_PREFIX}TOKEN`) as string)
  },

  /**
   * A new sign-in: its tokens and when it ends, 30 days ahead with
   * "Remember for 30 days" and 12 hours otherwise. Refreshed tokens
   * (setToken / setTokens) keep that end time.
   */
  startSession: (tokens: { refresh: string; access: string }, { remember }: { remember: boolean }) => {
    tokenStorage.setToken(tokens.access)
    tokenStorage.setTokens(tokens)
    window.localStorage.removeItem(LEGACY_SAVED_CREDENTIALS_KEY)
    window.localStorage.setItem(
      SESSION_EXPIRES_KEY,
      String(Date.now() + (remember ? REMEMBERED_SESSION_MS : SESSION_MS)),
    )
  },

  setToken: (token: string) => {
    window.localStorage.setItem(`${TOKEN_STORAGE_PREFIX}TOKEN`, JSON.stringify(token))
  },

  clearToken: () => {
    window.localStorage.removeItem(`${TOKEN_STORAGE_PREFIX}TOKEN`)
  },
  setTokens: (tokens: { refresh: string; access: string }) => {
    window.localStorage.setItem(`${TOKEN_STORAGE_PREFIX}TOKENS`, JSON.stringify(tokens))
  },

  getTokens: () => {
    if (isSessionExpired()) {
      dropSession()
      return null
    }
    const tokens = window.localStorage.getItem(`${TOKEN_STORAGE_PREFIX}TOKENS`)
    return tokens ? JSON.parse(tokens) : null
  },

  clearAll: () => {
    window.localStorage.removeItem(`${TOKEN_STORAGE_PREFIX}TOKENS`)
    window.localStorage.removeItem(SESSION_EXPIRES_KEY)
    // An older build could save the email and password here; never kept now.
    window.localStorage.removeItem(LEGACY_SAVED_CREDENTIALS_KEY)
  },
}
