"use client"

import { useState, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { SetPinForm } from "@/features/settings/components/sections/set-pin-form"
import { signOut } from "../../api/session"
import { useFinishSignIn, type SignInStep } from "../../hooks/use-auth-actions"
import { NewPasswordForm } from "./new-password-form"
import { SignInForm } from "./sign-in-form"

/** A step's heading and the line under it. */
function StepHeading({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <p className="text-sm text-muted-foreground">{children}</p>
    </div>
  )
}

/** The last sign-in step for someone without a security PIN: set it, then they're let in. */
function PinStep({ step, onCancel }: { step: Extract<SignInStep, { kind: "pin" }>; onCancel: () => void }) {
  const finish = useFinishSignIn({ pending: step.pending })
  return (
    <div className="space-y-6">
      <StepHeading title="Set your security PIN">
        Hi {step.pending.user.first_name}, choose 4 digits only you know. You&apos;ll use them to confirm sending
        applications on and returning them.
      </StepHeading>
      <SetPinForm
        knownPassword={step.password}
        submitLabel="Set PIN and sign in"
        onSaved={finish}
        isStacked
        secondaryAction={
          <Button type="button" variant="ghost" className="w-full" onClick={onCancel}>
            Use a different account
          </Button>
        }
      />
    </div>
  )
}

/**
 * The sign-in page's content: email and password; then, for someone still on their default password, a new
 * password; then, for anyone without one, their security PIN, before they're let in. Signed in, everyone lands on the
 * dashboard.
 */
export function SignInFlow() {
  const [step, setStep] = useState<SignInStep | null>(null)

  const backToSignIn = () => {
    // Drop the held-back sign-in's token, so nothing is sent as them.
    void signOut()
    setStep(null)
  }

  if (step?.kind === "pin") return <PinStep step={step} onCancel={backToSignIn} />

  if (step?.kind === "password") {
    return (
      <div className="space-y-6">
        <StepHeading title="Choose a new password">
          Hi {step.pending.user.first_name}, replace the password you were given with one only you know.
        </StepHeading>
        <NewPasswordForm step={step} onStep={setStep} onCancel={backToSignIn} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <StepHeading title="Sign in">Use your work email and the password you were given.</StepHeading>
      <SignInForm onStep={setStep} />
    </div>
  )
}
