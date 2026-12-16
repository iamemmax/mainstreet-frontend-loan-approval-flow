"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { HandCoins, Loader2 } from "lucide-react"
import { useForm, useWatch, type Control } from "react-hook-form"
import { toast } from "sonner"
import { MoneyText } from "@/components/shared/money-text"
import { NumberInput } from "@/components/shared/number-input"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useLoanProduct } from "@/features/api/loan-products/get-loan-product"
import { useCreateCounterOffer } from "@/features/api/loans/create-counter-offer"
import type { CounterOffer } from "@/features/api/types/loans/counter-offers.types"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { errorMessage, getApiErrorDetails } from "@/lib/api/errors"
import { Section } from "../../../detail/ui"
import { flatRepayment } from "../../../loans/repayment"
import { counterOfferFormSchema, nairaText, type CounterOfferFormValues } from "./counter-offer-rules"

/** The API's field names, so its field errors land on the right input. */
const FIELDS: (keyof CounterOfferFormValues)[] = ["amount", "tenor_months", "interest_rate", "comment"]

/**
 * The form starts from the offer being changed, or else from the application's own terms with any `suggested` terms
 * (such as the appraisal's recommendation) on top.
 */
function startingValues(
  loan: LoanDetail,
  changing: CounterOffer | null,
  suggested: Partial<CounterOfferFormValues> = {},
): CounterOfferFormValues {
  if (changing) {
    return {
      amount: String(Math.round(Number(changing.amount))),
      tenor_months: String(changing.tenor_months),
      interest_rate: Number(changing.interest_rate).toFixed(2),
      comment: changing.comment,
    }
  }
  return {
    amount: String(Math.round(Number(loan.amount))),
    tenor_months: String(loan.tenor_months),
    interest_rate: Number(loan.interest_rate).toFixed(2),
    comment: "",
    ...suggested,
  }
}

/** The line under the form's title. */
function formDescription(changing: CounterOffer | null, replacesPending: boolean) {
  if (changing) return "Saving makes a new counter offer with these terms; it becomes the one the applicant is sent."
  if (replacesPending) return "This becomes the latest, so it's the one the applicant is sent with the final approval."
  return "Offer the applicant different terms. They're sent with the final approval."
}

/** What the typed terms cost a month, worked out the way the API does (flat rate). */
function MonthlyPreview({ control }: { control: Control<CounterOfferFormValues> }) {
  const [amount, tenor, rate] = useWatch({ control, name: ["amount", "tenor_months", "interest_rate"] })
  const isComplete = Number(amount) > 0 && Number(tenor) > 0 && rate !== ""
  const repayment = isComplete ? flatRepayment(amount, Number(tenor), rate) : null
  return (
    <div className="rounded-xl bg-muted/60 px-4 py-3">
      <div className="text-xs text-muted-foreground">Monthly repayment</div>
      <div className="mt-0.5 text-lg font-semibold">{repayment ? <MoneyText value={repayment.monthly} /> : "—"}</div>
      {repayment && (
        <div className="text-xs text-muted-foreground">
          <MoneyText value={repayment.total} /> repayable in total
        </div>
      )}
    </div>
  )
}

/**
 * Different terms for the applicant: amount, tenor and rate within the loan product's ranges, and a note they'll
 * read in the email. Making one replaces a counter offer that's still pending, which is how terms are changed: the
 * API has no edit, so `changing` starts the form from that offer and saving makes a new one in its place.
 */
export function CounterOfferForm({
  loan,
  replacesPending,
  changing = null,
  suggested,
  onDone,
}: {
  loan: LoanDetail
  replacesPending: boolean
  /** The pending offer whose terms are being changed. */
  changing?: CounterOffer | null
  /** Terms to start a new offer from instead of the application's, e.g. the appraisal's recommendation. */
  suggested?: Partial<CounterOfferFormValues>
  /** Closes the form after a change is saved, or when the change is dropped. */
  onDone?: () => void
}) {
  const { data: product } = useLoanProduct(loan.loan_product.id)
  const form = useForm<CounterOfferFormValues>({
    resolver: zodResolver(counterOfferFormSchema(product)),
    defaultValues: startingValues(loan, changing, suggested),
  })
  const { mutate: create, isPending, error, reset } = useCreateCounterOffer()

  const onSubmit = (values: CounterOfferFormValues) =>
    create(
      {
        loanId: loan.id,
        input: {
          amount: values.amount,
          tenor_months: Number(values.tenor_months),
          interest_rate: values.interest_rate,
          comment: values.comment.trim(),
        },
      },
      {
        onSuccess: () => {
          toast.success(changing ? "Counter offer changed" : "Counter offer made")
          form.reset(startingValues(loan, null))
          onDone?.()
        },
        // Field errors go on their inputs; anything else shows under the form.
        onError: (failure) => {
          const fieldErrors = getApiErrorDetails(failure).fieldErrors ?? {}
          for (const field of FIELDS) {
            const message = fieldErrors[field]?.[0]
            if (message) form.setError(field, { message })
          }
        },
      },
    )

  return (
    <Section
      title={changing ? "Change the counter offer" : "Make a counter offer"}
      description={formDescription(changing, replacesPending)}
    >
      <Form {...form}>
        <form noValidate onSubmit={form.handleSubmit(onSubmit)} onChange={() => error && reset()} className="space-y-5">
          <div className="grid gap-5 @2xl:grid-cols-3">
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount (₦)</FormLabel>
                  <FormControl>
                    <NumberInput {...field} onValueChange={field.onChange} />
                  </FormControl>
                  {product && (
                    <FormDescription>
                      {nairaText(product.min_amount)} to {nairaText(product.max_amount)}
                    </FormDescription>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="tenor_months"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tenor (months)</FormLabel>
                  <FormControl>
                    <NumberInput {...field} onValueChange={field.onChange} />
                  </FormControl>
                  {product && (
                    <FormDescription>
                      {product.min_tenor_months} to {product.max_tenor_months} months
                    </FormDescription>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="interest_rate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rate (% flat a month)</FormLabel>
                  <FormControl>
                    <Input {...field} inputMode="decimal" className="tabular" />
                  </FormControl>
                  {product && (
                    <FormDescription>{Number(product.interest_rate).toFixed(2)}% on this product</FormDescription>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="grid gap-5 @2xl:grid-cols-[minmax(0,1fr)_14rem]">
            <FormField
              control={form.control}
              name="comment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Note for the applicant (optional)</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={3} placeholder="e.g. We can lend ₦1,000,000 over 6 months." />
                  </FormControl>
                  <FormDescription>Shown in the email the applicant receives.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <MonthlyPreview control={form.control} />
          </div>
          {error && !getApiErrorDetails(error).fieldErrors && (
            <p className="text-sm text-destructive">{errorMessage(error)}</p>
          )}
          <div className="flex justify-end gap-2 border-t pt-5">
            {changing && (
              <Button type="button" variant="outline" onClick={onDone} disabled={isPending}>
                Keep current terms
              </Button>
            )}
            <Button type="submit" disabled={isPending || (changing !== null && !form.formState.isDirty)}>
              {isPending ? <Loader2 className="animate-spin" aria-hidden /> : <HandCoins aria-hidden />}
              {changing ? "Save new terms" : "Make counter offer"}
            </Button>
          </div>
        </form>
      </Form>
    </Section>
  )
}
