"use client"

import { LogOut } from "lucide-react"
import { FormCard } from "@/components/shared/form-card"
import { Button } from "@/components/ui/button"
import { useSignOut } from "@/features/auth/hooks/use-auth-actions"
import { PasswordCard } from "./password-card"
import { PinCard } from "./pin-card"

/** The signed-in user's password, security PIN and this device's sign-in. */
export function SecuritySection() {
  const { mutate: signOut } = useSignOut()

  return (
    <>
      <PasswordCard />
      <PinCard />
      <FormCard
        title="This device"
        description="You're signed in here. Sign out when you're done on a shared computer."
        action={
          <Button variant="outline" onClick={() => signOut()}>
            <LogOut aria-hidden /> Sign out
          </Button>
        }
      />
    </>
  )
}
