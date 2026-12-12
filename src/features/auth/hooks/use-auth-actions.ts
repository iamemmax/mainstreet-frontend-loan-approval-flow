"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { changePasswordRequest } from "@/features/api/auth/change-password"
import type { CurrentUser } from "@/features/api/types/auth/auth.types"
import { landingPathFor } from "@/lib/rbac/landing"
import { keepSession, signIn, signOut, type PendingSignIn, type SignInInput } from "../api/session"
import { useAuth } from "./AuthContext"

/**
 * A sign-in held back for one more step: replacing the default password, or setting the security PIN. Either way it
 * carries the password they just typed, so they aren't asked for it again.
 */
export type SignInStep =
  | { kind: "password"; pending: PendingSignIn; currentPassword: string }
  | { kind: "pin"; pending: PendingSignIn; password: string }

/** True for someone who moves applications on or back (everyone but system administrators) and has no PIN yet. */
export function needsPin(user: CurrentUser) {
  return !user.has_pin && user.role !== "SYSTEM_ADMINISTRATOR"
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
 * Signs in. Someone still on their default password, or without a security PIN, isn't let in yet: `onStep` gets the
 * sign-in, which the password and PIN steps finish.
 */
export function useSignIn({ next, onStep }: { next?: string; onStep: (step: SignInStep) => void }) {
  const enterApp = useEnterApp(next)
  return useMutation({
    mutationFn: signIn,
    onSuccess: (pending, input: SignInInput) => {
      if (!pending.user.changed_password) {
        onStep({ kind: "password", pending, currentPassword: input.password })
        return
      }
      if (needsPin(pending.user)) {
        onStep({ kind: "pin", pending, password: input.password })
        return
      }
      enterApp(pending, pending.user)
    },
  })
}

/**
 * Replaces the default password during sign-in, then lets them in, or on to setting their PIN if they have none.
 * Failures go to the error modal.
 */
export function useReplaceDefaultPassword({
  pending,
  next,
  onStep,
}: {
  pending: PendingSignIn
  next?: string
  onStep: (step: SignInStep) => void
}) {
  const enterApp = useEnterApp(next)
  return useMutation({
    mutationFn: changePasswordRequest,
    onSuccess: (user, { new_password }) => {
      if (needsPin(user)) {
        onStep({ kind: "pin", pending: { ...pending, user }, password: new_password })
        return
      }
      enterApp(pending, user)
      toast.success("Password changed. You're signed in.")
    },
  })
}

/** Finishes a sign-in held back for the PIN, once it's set: lets them in with the updated user. */
export function useFinishSignIn({ pending, next }: { pending: PendingSignIn; next?: string }) {
  const enterApp = useEnterApp(next)
  return (user: CurrentUser) => {
    enterApp(pending, user)
    toast.success("PIN set. You're signed in.")
  }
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
