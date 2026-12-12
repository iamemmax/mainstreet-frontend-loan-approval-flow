import { z } from "zod"
import { pageFields, responseFields } from "../common/response.schema"
import { userSummarySchema } from "../common/summary.schema"

export const LOAN_PRODUCT_CATEGORIES = ["RETAIL", "SME"] as const
export const loanProductCategorySchema = z.enum(LOAN_PRODUCT_CATEGORIES)

export const LOAN_PRODUCT_CATEGORY_LABELS: Record<(typeof LOAN_PRODUCT_CATEGORIES)[number], string> = {
  RETAIL: "Retail",
  SME: "SME",
}

/** A loan product as the API returns it (LoanProductOut). Amounts and the rate are decimal strings. */
export const loanProductSchema = z.object({
  id: z.string(),
  /** Generated from the category and name, e.g. RTL-SAL. Never changes. */
  code: z.string(),
  name: z.string(),
  category: loanProductCategorySchema,
  category_label: z.string(),
  /** Monthly flat rate in percent: "3.50" is 3.5% a month. */
  interest_rate: z.string(),
  /** Naira, e.g. "50000.00". */
  min_amount: z.string(),
  /** Naira, e.g. "2000000.00". */
  max_amount: z.string(),
  min_tenor_months: z.number().int(),
  max_tenor_months: z.number().int(),
  /** Inactive products stay listed but take no new applications. */
  is_active: z.boolean(),
  created_by: userSummarySchema.nullable(),
  updated_by: userSummarySchema.nullable(),
  created_at: z.string(),
  updated_at: z.string(),
})

/** GET /loan-products/: one page of products. */
export const loanProductPageSchema = z.object({ ...pageFields, results: z.array(loanProductSchema) })

/** GET, POST, PUT and PATCH of one loan product. */
export const loanProductResponseSchema = z.object({ ...responseFields, data: loanProductSchema })

/** GET /loan-products/ */
export const loanProductPageResponseSchema = z.object({ ...responseFields, data: loanProductPageSchema })
