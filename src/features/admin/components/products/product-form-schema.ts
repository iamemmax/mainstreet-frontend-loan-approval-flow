import { z } from "zod"
import { loanProductCategorySchema } from "@/features/api/schemas/loan-products/loan-products.schema"
import type { LoanProduct, LoanProductInput } from "@/features/api/types/loan-products/loan-products.types"

/** Whole-number digits from NumberInput, e.g. "1500000". */
const wholeNumber = (message: string) => z.string().regex(/^\d+$/, message)

/** The create and edit form. Amounts are whole naira and tenors whole months, kept as digits while typing. */
export const productFormSchema = z
  .object({
    name: z.string().trim().min(1, "Enter the product's name").max(100, "Keep the name under 100 characters"),
    category: loanProductCategorySchema,
    interest_rate: z
      .string()
      .trim()
      .regex(/^\d{1,3}(\.\d{1,2})?$/, "Enter a rate such as 3.5")
      .refine((rate) => Number(rate) > 0 && Number(rate) <= 100, "The rate must be above 0 and at most 100"),
    min_amount: wholeNumber("Enter an amount"),
    max_amount: wholeNumber("Enter an amount"),
    min_tenor_months: wholeNumber("Enter a tenor"),
    max_tenor_months: wholeNumber("Enter a tenor"),
    is_active: z.boolean(),
  })
  .superRefine((values, ctx) => {
    if (Number(values.min_amount) > Number(values.max_amount)) {
      ctx.addIssue({ code: "custom", path: ["max_amount"], message: "Must be at least the min" })
    }
    if (Number(values.min_tenor_months) < 1) {
      ctx.addIssue({ code: "custom", path: ["min_tenor_months"], message: "At least 1 month" })
    }
    if (Number(values.min_tenor_months) > Number(values.max_tenor_months)) {
      ctx.addIssue({ code: "custom", path: ["max_tenor_months"], message: "Must be at least the min" })
    }
  })

export type ProductFormValues = z.infer<typeof productFormSchema>

export const EMPTY_PRODUCT: ProductFormValues = {
  name: "",
  category: "RETAIL",
  interest_rate: "",
  min_amount: "",
  max_amount: "",
  min_tenor_months: "",
  max_tenor_months: "",
  is_active: true,
}

/** "50000.00" → "50000": the form works in whole naira. */
function wholeDigits(decimal: string) {
  return String(Math.round(Number(decimal)))
}

/** An existing product as form values. */
export function productToForm(product: LoanProduct): ProductFormValues {
  return {
    name: product.name,
    category: product.category,
    // "3.50" → "3.5"
    interest_rate: String(Number(product.interest_rate)),
    min_amount: wholeDigits(product.min_amount),
    max_amount: wholeDigits(product.max_amount),
    min_tenor_months: String(product.min_tenor_months),
    max_tenor_months: String(product.max_tenor_months),
    is_active: product.is_active,
  }
}

/** Form values as the API's request body. */
export function formToInput(values: ProductFormValues): LoanProductInput {
  return {
    ...values,
    name: values.name.trim(),
    min_tenor_months: Number(values.min_tenor_months),
    max_tenor_months: Number(values.max_tenor_months),
  }
}
