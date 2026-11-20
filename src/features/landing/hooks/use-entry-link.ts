"use client"

import { useAuth } from "@/features/auth/hooks/AuthContext"
import { landingPathFor } from "@/lib/rbac/landing"

/** Where the landing page's main button goes: straight to work if signed in, otherwise to sign-in. */
export function useEntryLink(): { href: string; label: string } {
  const {
    authState: { isAuthenticated },
  } = useAuth()
  if (isAuthenticated) return { href: landingPathFor(), label: "Open your dashboard" }
  return { href: "/login", label: "Staff sign in" }
}
