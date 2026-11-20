"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"
import { FormCard } from "@/components/shared/form-card"
import { PasswordInput } from "@/components/shared/password-input"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { useChangePassword } from "@/features/api/auth/change-password"
import { useAuth } from "@/features/auth/hooks/AuthContext"
import { passwordFormSchema } from "../../schemas"
import type { PasswordFormValues } from "../../types"
import { checklistFor, PasswordChecklist, StrengthMeter } from "./password-strength"

const EMPTY: PasswordFormValues = { current_password: "", new_password: "", confirm_password: "" }

const FIELDS: { name: keyof PasswordFormValues; label: string; autoComplete: string }[] = [
  { name: "current_password", label: "Current password", autoComplete: "current-password" },
  { name: "new_password", label: "New password", autoComplete: "new-password" },
  { name: "confirm_password", label: "Confirm new password", autoComplete: "new-password" },
]

/** Change the sign-in password: current password, a strength meter and a live checklist. */
export function PasswordCard() {
  const {
    authState: { user: me },
  } = useAuth()
  const { mutate: changePassword, isPending } = useChangePassword()
  const form = useForm<PasswordFormValues>({ resolver: zodResolver(passwordFormSchema), defaultValues: EMPTY })
  const values = useWatch({ control: form.control }) as PasswordFormValues

  const onSubmit = ({ current_password, new_password }: PasswordFormValues) => {
    // confirm_password only checks the typing; the API takes the other two.
    changePassword({ current_password, new_password }, { onSuccess: onPasswordChanged })
  }

  const onPasswordChanged = () => {
    form.reset(EMPTY)
    toast.success("Password changed. Use it the next time you sign in.")
  }

  return (
    <Form {...form}>
      <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
        <FormCard
          title="Password"
          description={
            me && !me.changed_password
              ? "You're still using the password you were given. Change it to one only you know."
              : "The password you sign in with."
          }
          footer={
            <Button type="submit" disabled={!form.formState.isDirty || isPending}>
              {isPending && <Loader2 className="animate-spin" aria-hidden />}
              Change password
            </Button>
          }
        >
          <div className="grid gap-8 md:grid-cols-[minmax(0,22rem)_1fr]">
            <div className="space-y-5">
              {FIELDS.map(({ name, label, autoComplete }) => (
                <FormField
                  key={name}
                  control={form.control}
                  name={name}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{label}</FormLabel>
                      <FormControl>
                        <PasswordInput {...field} label={label} autoComplete={autoComplete} />
                      </FormControl>
                      {name === "new_password" && <StrengthMeter password={values.new_password} />}
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
            </div>
            <PasswordChecklist items={checklistFor(values)} className="self-start" />
          </div>
        </FormCard>
      </form>
    </Form>
  )
}
