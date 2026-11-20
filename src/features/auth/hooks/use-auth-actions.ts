"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { changePasswordRequest } from "@/features/api/auth/change-password"
import type { CurrentUser } from "@/features/api/types/auth/auth.types"
import { landingPathFor } from "@/lib/rbac/landing"
import { keepSession, signIn, signOut, type PendingSignIn, type SignInInput } from "../api/session"
import { useAuth } from "./AuthContext"

/** A sign-in held back until the default password is replaced, with the password they signed in with. */
export interface PasswordChangeRequired {
  pending: PendingSignIn
  /** What they just typed; sent as the current password so they don't have to type it again. */
  currentPassword: string
}

/** Lets a signed-in user into the app: keeps the session, tells AuthProvider and goes to `next` or their home. */
function useEnterApp(next?: string) {
  const queryClient = useQueryClient()
  const router = useRouter()
  const { authDispatch } = useAuth()
  return (pending: PendingSignIn, user: CurrentUser) => {
    keepSession(pending)
    // A different user sees different data, so drop everything cached.
    queryClient.clear()
    authDispatch?.({ type: "LOGIN", payload: user })
    router.replace(next ?? landingPathFor())
  }
}

/**
 * Signs in. Someone still on their default password isn't let in: `onPasswordChangeRequired` gets the sign-in,
 * which `useReplaceDefaultPassword` finishes once they've chosen a new one.
 */
export function useSignIn({
  next,
  onPasswordChangeRequired,
}: {
  next?: string
  onPasswordChangeRequired: (step: PasswordChangeRequired) => void
}) {
  const enterApp = useEnterApp(next)
  return useMutation({
    mutationFn: signIn,
    onSuccess: (pending, input: SignInInput) => {
      if (!pending.user.changed_password) {
        onPasswordChangeRequired({ pending, currentPassword: input.password })
        return
      }
      enterApp(pending, pending.user)
    },
  })
}

/** Replaces the default password during sign-in, then lets them in. Failures go to the error modal. */
export function useReplaceDefaultPassword({ pending, next }: { pending: PendingSignIn; next?: string }) {
  const enterApp = useEnterApp(next)
  return useMutation({
    mutationFn: changePasswordRequest,
    onSuccess: (user) => {
      enterApp(pending, user)
      toast.success("Password changed. You're signed in.")
    },
  })
}

/** Signs out on this device and returns to the sign-in page. */
export function useSignOut() {
  const queryClient = useQueryClient()
  const router = useRouter()
  const { authDispatch } = useAuth()
  return useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      authDispatch?.({ type: "LOGOUT" })
      queryClient.clear()
      router.replace("/login")
    },
  })
}
