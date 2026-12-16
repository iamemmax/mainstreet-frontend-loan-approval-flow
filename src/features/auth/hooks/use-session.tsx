"use client"

import { createContext, useContext, useMemo, type ReactNode } from "react"
import { can } from "@/lib/rbac/can"
import type { Permission } from "@/lib/rbac/permissions"
import type { CurrentUser } from "@/features/api/types/auth/auth.types"
import { sessionForUser } from "../api/session"
import type { Session } from "../types"

/** The app's view of the signed-in user (role and permissions), worked out from the API user in AuthContext. */
export function useStaffSession(user: CurrentUser | null): Session | null {
  return useMemo(() => (user ? sessionForUser(user) : null), [user])
}

const SessionContext = createContext<Session | null>(null)

/** Provided by the staff layout once a session is confirmed. */
export function SessionProvider({ session, children }: { session: Session; children: ReactNode }) {
  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>
}

export function useSession(): Session {
  const session = useContext(SessionContext)
  if (!session) throw new Error("useSession must be used inside the staff layout")
  return session
}

export function useCan(permission: Permission): boolean {
  return can(useSession(), permission)
}
