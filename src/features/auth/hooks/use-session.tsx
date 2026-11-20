"use client"

import { useQuery } from "@tanstack/react-query"
import { createContext, useContext, type ReactNode } from "react"
import { can } from "@/lib/rbac/can"
import type { Permission } from "@/lib/rbac/permissions"
import { QUERY_KEYS } from "@/features/api/query-keys"
import type { CurrentUser } from "@/features/api/types/auth/auth.types"
import { sessionForUser } from "../api/session"
import type { Session } from "../types"

/** The app's view of the signed-in user (role and permissions), worked out from the API user in AuthContext. */
export function useStaffSession(user: CurrentUser | null) {
  return useQuery({
    queryKey: [...QUERY_KEYS.USER_SESSION, user?.id],
    queryFn: () => sessionForUser(user as CurrentUser),
    enabled: user !== null,
    staleTime: 5 * 60_000,
  })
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
