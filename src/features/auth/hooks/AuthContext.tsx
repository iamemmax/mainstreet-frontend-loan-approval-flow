"use client"
import React from "react"
import { adminAxios, deleteAxiosDefaultToken, endSession, setAxiosDefaultToken } from "@/lib/axios"
import { tokenStorage } from "@/lib/token-storage"
import { AuthState, AuthAction, AuthDispatch } from "@/features/auth/types"
import { getAuthenticatedUser } from "@/features/api/auth/get-authenticated-user"

const initialAuthState: AuthState = {
  isAuthenticated: false,
  user: null,
  isLoading: true,
}
// 
const authReducer: React.Reducer<AuthState, AuthAction> = (state: AuthState, action: AuthAction) => {
  switch (action.type) {
    case "LOGIN":
      return { ...state, isAuthenticated: true, user: action.payload }

    case "LOGOUT":
      tokenStorage.clearToken()
      return { ...state, isAuthenticated: false, user: null }

    case "STOP_LOADING":
      return { ...state, isLoading: false }

    default:
      throw new Error("Unknown action type")
  }
}

const AuthContext = React.createContext<{
  authState: AuthState
  authDispatch: AuthDispatch
}>({ authState: initialAuthState, authDispatch: null })

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, authDispatch] = React.useReducer(authReducer, initialAuthState)

  React.useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = tokenStorage.getToken()

        if (token === null || token === undefined) {
          return
        }

        setAxiosDefaultToken(token, adminAxios)

        const user = await getAuthenticatedUser()
        // Still on the default password: not let in until they replace it, which happens at sign-in.
        if (!user.changed_password) {
          tokenStorage.clearToken()
          tokenStorage.clearAll()
          deleteAxiosDefaultToken()
          return
        }
        authDispatch({ type: "LOGIN", payload: user })
      } catch {
        tokenStorage.clearToken()
        deleteAxiosDefaultToken()
      } finally {
        authDispatch({ type: "STOP_LOADING" })
      }
    }

    fetchUser()
  }, [])

  // Sign out as soon as the session reaches its time limit (12 hours, or 30
  // days with "Remember me"), even while nothing is loading: checked every
  // half minute and whenever the tab or app comes back into view.
  const isSignedIn = authState.isAuthenticated
  React.useEffect(() => {
    if (!isSignedIn) return
    // getTokens() drops a session past its end time and returns null.
    const check = () => {
      if (!tokenStorage.getTokens()) endSession()
    }
    const onVisible = () => {
      if (document.visibilityState === "visible") check()
    }
    const timer = window.setInterval(check, 30_000)
    document.addEventListener("visibilitychange", onVisible)
    window.addEventListener("focus", check)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener("visibilitychange", onVisible)
      window.removeEventListener("focus", check)
    }
  }, [isSignedIn])

  return <AuthContext.Provider value={{ authState, authDispatch }}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = React.useContext(AuthContext)

  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }

  return context
}
