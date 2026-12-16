"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { ErrorState } from "@/components/shared/empty-state"
import { NumberInput } from "@/components/shared/number-input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { useSystemConstants } from "@/features/api/constants/system-constants"
import { useUpdateSystemConstants } from "@/features/api/constants/update-system-constants"
import type { SystemConstants } from "@/features/api/types/constants/system-constants.types"
import { useCan } from "@/features/auth/hooks/use-session"
import { formatDateTime } from "@/lib/format/date"
import { formatNaira, nairaToKobo } from "@/lib/format/money"
import { AdminPage } from "./admin-page"
import {
  TEAM_EMAIL_FIELDS,
  constantsToForm,
  formToPatch,
  systemSettingsSchema,
  type SystemSettingsValues,
} from "./system-settings/form-schema"

/** The bank-wide settings the workflow uses: the team inboxes it emails and the branch supervisor amount. */
export function SystemSettingsAdmin() {
  const { data, error, isPending, refetch } = useSystemConstants()
  return (
    <AdminPage
      title="System settings"
      description="Team inboxes for workflow emails, and the amount branch supervisor sends straight to MCC."
    >
      {error && <ErrorState error={error} onRetry={() => void refetch()} title="Couldn't load the system settings" />}
      {!error && isPending && <Skeleton className="h-[28rem] w-full max-w-3xl rounded-2xl" />}
      {/* Keyed so the form starts from the saved values after each save. */}
      {data && <SettingsForm key={data.updated_at} constants={data} />}
    </AdminPage>
  )
}

/** "Last changed by Ifeoma Nwosu on 13 Dec 2026, 10:00". */
function lastChangedLine(constants: SystemConstants): string {
  const when = formatDateTime(constants.updated_at)
  if (!constants.updated_by) return `Last changed ${when}`
  const who = `${constants.updated_by.first_name} ${constants.updated_by.last_name}`.trim()
  return `Last changed by ${who} on ${when}`
}

/** The settings form; only the system administrator can save it, everyone else reads it. */
function SettingsForm({ constants }: { constants: SystemConstants }) {
  const canEdit = useCan("admin:workflow")
  const saved = constantsToForm(constants)
  const form = useForm<SystemSettingsValues>({ resolver: zodResolver(systemSettingsSchema), defaultValues: saved })
  const { mutate: save, isPending } = useUpdateSystemConstants()

  const onSubmit = (values: SystemSettingsValues) => {
    save(formToPatch(values, saved), { onSuccess: () => toast.success("System settings saved") })
  }

  return (
    <Form {...form}>
      <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="max-w-3xl space-y-5">
        <Card>
          <CardHeader className="border-b">
            <CardTitle>Team inboxes</CardTitle>
            <CardDescription>
              When an application reaches one of these teams, its inbox is emailed instead of each member. Leave one
              empty to email each member.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {TEAM_EMAIL_FIELDS.map((field) => (
              <FormField
                key={field.name}
                control={form.control}
                name={field.name}
                render={({ field: input }) => (
                  <FormItem>
                    <FormLabel>{field.label}</FormLabel>
                    <FormControl>
                      <Input
                        {...input}
                        type="email"
                        autoComplete="off"
                        placeholder="Each member is emailed"
                        readOnly={!canEdit}
                      />
                    </FormControl>
                    <FormDescription>{field.description}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b">
            <CardTitle>Branch Supervisor</CardTitle>
            <CardDescription>
              Retail applications of this amount or less are assessed by the branch supervisor and go from them straight
              to MCC, past the credit analyst. Leave it empty to send every application to the credit analyst.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="head_retail_loan_assessment_amount"
              render={({ field }) => (
                <FormItem className="max-w-xs">
                  <FormLabel>Amount (₦)</FormLabel>
                  <FormControl>
                    <NumberInput
                      ref={field.ref}
                      name={field.name}
                      onBlur={field.onBlur}
                      value={field.value}
                      onValueChange={field.onChange}
                      readOnly={!canEdit}
                    />
                  </FormControl>
                  <FormDescription>
                    {field.value ? formatNaira(nairaToKobo(Number(field.value))) : "Not set"}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
          <span>{lastChangedLine(constants)}</span>
          {canEdit && (
            <Button type="submit" disabled={isPending || !form.formState.isDirty}>
              {isPending ? "Saving…" : "Save settings"}
            </Button>
          )}
        </div>
      </form>
    </Form>
  )
}
