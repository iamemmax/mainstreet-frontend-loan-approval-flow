"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { KeyRound, Loader2 } from "lucide-react"
import type { ReactNode } from "react"
import { useForm, type UseFormReturn } from "react-hook-form"
import { PasswordInput } from "@/components/shared/password-input"
import { PinInput } from "@/components/shared/pin-input"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { useSetPin } from "@/features/api/auth/set-pin"
import type { CurrentUser } from "@/features/api/types/auth/auth.types"
import { getApiErrorDetails } from "@/lib/api/errors"
import { setPinFormSchema } from "../../schemas"
import type { SetPinFormValues } from "../../types"

const PIN_FIELDS: { name: "pin" | "confirm_pin"; label: string }[] = [
  { name: "pin", label: "New PIN" },
  { name: "confirm_pin", label: "Confirm PIN" },
]

/**
 * Puts the API's reasons next to their fields (`pin`, and `password` when it's on screen); anything else shows under
 * the form.
 */
function showApiError(form: UseFormReturn<SetPinFormValues>, error: unknown, hasPasswordField: boolean) {
  const { fieldErrors, message } = getApiErrorDetails(error)
  const pinError = fieldErrors?.pin?.[0]
  const passwordError = fieldErrors?.password?.[0]
  if (pinError) form.setError("pin", { message: pinError })
  if (passwordError && hasPasswordField) form.setError("password", { message: passwordError })
  else if (passwordError) form.setError("root", { message: passwordError })
  if (!pinError && !passwordError) form.setError("root", { message })
}

/**
 * Sets or replaces the security PIN that confirms advancing and returning applications: the PIN twice, then the
 * account password. When the password is already known (just typed at sign-in) it's sent without asking again.
 */
export function SetPinForm({
  knownPassword,
  submitLabel,
  onSaved,
  secondaryAction,
  isStacked = false,
}: {
  knownPassword?: string
  submitLabel: string
  onSaved: (user: CurrentUser) => void
  /** e.g. "Use a different account" or "Not now", beside the submit button. */
  secondaryAction?: ReactNode
  /** Full-width buttons, one above the other, as on the sign-in page. */
  isStacked?: boolean
}) {
  const form = useForm<SetPinFormValues>({
    resolver: zodResolver(setPinFormSchema),
    defaultValues: { pin: "", confirm_pin: "", password: knownPassword ?? "" },
  })
  const { mutate: setPin, isPending } = useSetPin()
  const rootError = form.formState.errors.root?.message

  const onSubmit = ({ pin, password }: SetPinFormValues) => {
    // confirm_pin only checks the typing; the API takes the other two.
    setPin(
      { pin, password },
      { onSuccess: onSaved, onError: (error) => showApiError(form, error, knownPassword === undefined) },
    )
  }

  return (
    <Form {...form}>
      <form noValidate className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
        {PIN_FIELDS.map(({ name, label }, index) => (
          <FormField
            key={name}
            control={form.control}
            name={name}
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel>{label}</FormLabel>
                <FormControl>
                  <PinInput
                    value={field.value}
                    onChange={field.onChange}
                    invalid={fieldState.invalid}
                    disabled={isPending}
                    autoFocus={index === 0}
                    aria-label={label}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ))}
        {knownPassword === undefined && (
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Your password</FormLabel>
                <FormControl>
                  <PasswordInput {...field} label="Your password" autoComplete="current-password" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        {rootError && (
          <p role="alert" className="text-[13px] font-medium text-destructive">
            {rootError}
          </p>
        )}
        <div className={isStacked ? "flex flex-col gap-2" : "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"}>
          {!isStacked && secondaryAction}
          <Button type="submit" className={isStacked ? "h-11 w-full" : undefined} disabled={isPending}>
            {isPending ? <Loader2 className="animate-spin" aria-hidden /> : <KeyRound aria-hidden />}
            {submitLabel}
          </Button>
          {isStacked && secondaryAction}
        </div>
      </form>
    </Form>
  )
}
