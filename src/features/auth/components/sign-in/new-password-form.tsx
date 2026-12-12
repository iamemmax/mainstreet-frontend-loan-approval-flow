"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowRight, Loader2 } from "lucide-react"
import { useForm, useWatch } from "react-hook-form"
import { PasswordInput } from "@/components/shared/password-input"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import {
  checklistFor,
  PasswordChecklist,
  StrengthMeter,
} from "@/features/settings/components/sections/password-strength"
import { passwordFormSchema } from "@/features/settings/schemas"
import type { PasswordFormValues } from "@/features/settings/types"
import { useReplaceDefaultPassword, type SignInStep } from "../../hooks/use-auth-actions"

const FIELDS: { name: "new_password" | "confirm_password"; label: string }[] = [
  { name: "new_password", label: "New password" },
  { name: "confirm_password", label: "Confirm new password" },
]

/**
 * The second sign-in step for someone still on their default password: a new password, typed twice, before they
 * are let in. The password they just signed in with is sent as the current one.
 */
export function NewPasswordForm({
  step,
  next,
  onStep,
  onCancel,
}: {
  step: Extract<SignInStep, { kind: "password" }>
  next?: string
  /** Hands on to the PIN step, for someone who has no PIN yet. */
  onStep: (step: SignInStep) => void
  /** Back to the sign-in form, e.g. to use a different account. */
  onCancel: () => void
}) {
  const form = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: { current_password: step.currentPassword, new_password: "", confirm_password: "" },
  })
  const values = useWatch({ control: form.control }) as PasswordFormValues
  const { mutate: replacePassword, isPending } = useReplaceDefaultPassword({ pending: step.pending, next, onStep })

  const onSubmit = ({ current_password, new_password }: PasswordFormValues) => {
    // confirm_password only checks the typing; the API takes the other two.
    replacePassword({ current_password, new_password })
  }

  return (
    <Form {...form}>
      <form className="space-y-5" noValidate onSubmit={form.handleSubmit(onSubmit)}>
        {FIELDS.map(({ name, label }, index) => (
          <FormField
            key={name}
            control={form.control}
            name={name}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{label}</FormLabel>
                <FormControl>
                  <PasswordInput {...field} label={label} autoComplete="new-password" autoFocus={index === 0} />
                </FormControl>
                {name === "new_password" && <StrengthMeter password={values.new_password} />}
                <FormMessage />
              </FormItem>
            )}
          />
        ))}
        <PasswordChecklist items={checklistFor(values)} />
        <Button type="submit" className="h-11 w-full" disabled={isPending}>
          {isPending && <Loader2 className="animate-spin" aria-hidden />}
          Save password and continue <ArrowRight aria-hidden />
        </Button>
        <Button type="button" variant="ghost" className="w-full" disabled={isPending} onClick={onCancel}>
          Use a different account
        </Button>
      </form>
    </Form>
  )
}
