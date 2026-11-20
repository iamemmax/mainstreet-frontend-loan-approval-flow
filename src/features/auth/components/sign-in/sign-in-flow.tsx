"use client"

import { useState } from "react"
import { takeIntent } from "@/lib/navigation/intent"
import { signOut } from "../../api/session"
import type { PasswordChangeRequired } from "../../hooks/use-auth-actions"
import { NewPasswordForm } from "./new-password-form"
import { SignInForm } from "./sign-in-form"

/**
 * The sign-in page's content: email and password, then, for someone still on their default password, a new
 * password before they're let in. Returns to the page that sent you here, if any, once signed in.
 */
export function SignInFlow() {
  const [next] = useState(() => takeIntent("afterSignIn"))
  const [passwordStep, setPasswordStep] = useState<PasswordChangeRequired | null>(null)
  // Only accept in-app paths, never an absolute URL.
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : undefined

  const backToSignIn = () => {
    // Drop the held-back sign-in's token, so nothing is sent as them.
    void signOut()
    setPasswordStep(null)
  }

  if (passwordStep) {
    return (
      <div className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">Choose a new password</h2>
          <p className="text-sm text-muted-foreground">
            Hi {passwordStep.pending.user.first_name}, replace the password you were given with one only you know.
            You&apos;ll be signed in straight after.
          </p>
        </div>
        <NewPasswordForm step={passwordStep} next={safeNext} onCancel={backToSignIn} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">Sign in</h2>
        <p className="text-sm text-muted-foreground">Use your work email and the password you were given.</p>
      </div>
      <SignInForm next={safeNext} onPasswordChangeRequired={setPasswordStep} />
    </div>
  )
}
