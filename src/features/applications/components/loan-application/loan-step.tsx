"use client"

import { Building2, UserRound, type LucideIcon } from "lucide-react"
import { useFormContext, useWatch, type Control } from "react-hook-form"
import { FormItem, FormLabel } from "@/components/ui/form"
import { cn } from "@/lib/utils"
import { Section } from "../new-application/fields"
import { amountHint, tenorHint } from "../new-application/range-hints"
import { useIntakeProducts } from "../new-application/use-intake-products"
import { SelectField, TextareaField, TextField } from "./form-fields"
import type { LoanApplicationFormValues } from "./schema"

type Segment = LoanApplicationFormValues["segment"]

const SEGMENTS: { value: Segment; label: string; hint: string; icon: LucideIcon }[] = [
  { value: "RETAIL", label: "Retail", hint: "Salaried individuals and consumers", icon: UserRound },
  { value: "SME", label: "SME", hint: "Registered small and medium businesses", icon: Building2 },
]

/** What the product picker says before one is chosen: loading, failed, none for this segment, or a prompt. */
function productPlaceholder({ isPending, isError, products }: ReturnType<typeof useIntakeProducts>, segment: Segment) {
  if (isPending) return "Loading products…"
  if (isError) return "Couldn't load products"
  if (products.length === 0) return `No active ${segment === "SME" ? "SME" : "retail"} products`
  return "Choose a product"
}

/** Step 1: the segment, then a product of it, the amount and tenor within its ranges, and the purpose. */
export function LoanStep() {
  const form = useFormContext<LoanApplicationFormValues>()
  const [segment, productId, amount, tenor] = useWatch({
    control: form.control,
    name: ["segment", "loan.loan_product_id", "loan.amount", "loan.tenor_months"],
  })
  const products = useIntakeProducts(segment === "SME" ? "sme" : "retail")
  const product = products.products.find((candidate) => candidate.id === productId)

  /** Picks a segment; its products differ, so the product is cleared. */
  const chooseSegment = (value: Segment) => {
    form.setValue("segment", value)
    form.setValue("loan.loan_product_id", "")
  }

  return (
    <Section title="Loan details" description="Choose the segment and product, then the amount and tenor.">
      <FormItem className="sm:col-span-2">
        <FormLabel>Segment</FormLabel>
        <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Segment">
          {SEGMENTS.map(({ value, label, hint, icon: Icon }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={segment === value}
              onClick={() => chooseSegment(value)}
              className={cn(
                "flex items-start gap-3 rounded-lg border p-4 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                segment === value ? "border-primary bg-primary/5" : "hover:bg-muted/50",
              )}
            >
              <Icon className="mt-0.5 size-5 text-muted-foreground" aria-hidden />
              <span>
                <span className="block text-sm font-medium">{label}</span>
                <span className="block text-xs text-muted-foreground">{hint}</span>
              </span>
            </button>
          ))}
        </div>
      </FormItem>
      <SelectField
        name="loan.loan_product_id"
        label="Product"
        span
        options={products.products.map((option) => ({ value: option.id, label: option.name }))}
        disabled={products.isPending || products.isError || products.products.length === 0}
        placeholder={productPlaceholder(products, segment)}
        description={product && `${(product.monthlyRateBps / 100).toFixed(2)}% a month, flat`}
      />
      <TextField name="loan.amount" label="Amount requested (₦)" kind="amount" hint={amountHint(product, amount)} />
      <TextField name="loan.tenor_months" label="Tenor (months)" kind="amount" hint={tenorHint(product, tenor)} />
      <TextareaField name="loan.purpose" label="Purpose" placeholder="e.g. Working capital to restock inventory" />
    </Section>
  )
}

/** The chosen product, for the range check on Continue and the review. */
export function useChosenProduct(control: Control<LoanApplicationFormValues>) {
  const [segment, productId] = useWatch({ control, name: ["segment", "loan.loan_product_id"] })
  const { products } = useIntakeProducts(segment === "SME" ? "sme" : "retail")
  return products.find((candidate) => candidate.id === productId)
}
