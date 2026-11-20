"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowRight, Loader2 } from "lucide-react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { PasswordInput } from "@/components/shared/password-input"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { loginInputSchema } from "@/features/api/schemas/auth/auth.schema"
import { BRAND } from "@/lib/brand"
import { useSignIn, type PasswordChangeRequired } from "../../hooks/use-auth-actions"

const signInFormSchema = loginInputSchema.extend({ remember: z.boolean() })
type SignInValues = z.infer<typeof signInFormSchema>

/**
 * Work email and password. A failed sign-in is explained in the error modal; someone still on their default
 * password is handed to `onPasswordChangeRequired` instead of being let in.
 */
export function SignInForm({
  next,
  onPasswordChangeRequired,
}: {
  next?: string
  onPasswordChangeRequired: (step: PasswordChangeRequired) => void
}) {
  const form = useForm<SignInValues>({
    resolver: zodResolver(signInFormSchema),
    defaultValues: { email: "", password: "", remember: false },
    mode: "onChange",
    reValidateMode: "onChange",
  })
  const { mutate: signIn, isPending } = useSignIn({ next, onPasswordChangeRequired })

  const onSubmit = (values: SignInValues) => {
    signIn(values)
  }

  return (
    <Form {...form}>
      <form className="space-y-5" noValidate onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Work email</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="email"
                  autoComplete="username"
                  autoFocus
                  placeholder={`name@${BRAND.staff_email_domain}`}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-baseline justify-between">
                <FormLabel>Password</FormLabel>
                <span className="text-xs text-muted-foreground">Forgot it? Ask your system administrator.</span>
              </div>
              <FormControl>
                <PasswordInput {...field} label="Password" autoComplete="current-password" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="remember"
          render={({ field }) => (
            <FormItem className="flex items-center gap-2.5">
              <FormControl>
                <Checkbox checked={field.value} onCheckedChange={(checked) => field.onChange(checked === true)} />
              </FormControl>
              <FormLabel className="font-normal">Keep me signed in for 30 days</FormLabel>
            </FormItem>
          )}
        />
        <Button type="submit" className="h-11 w-full" disabled={isPending}>
          {isPending && <Loader2 className="animate-spin" aria-hidden />}
          Sign in <ArrowRight aria-hidden />
        </Button>
      </form>
    </Form>
  )
}
