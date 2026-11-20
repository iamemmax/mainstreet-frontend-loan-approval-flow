import type { Product } from "@/features/admin/types"
import { useLoanProducts } from "@/features/api/loan-products/list-loan-products"
import type { LoanProduct } from "@/features/api/types/loan-products/loan-products.types"
import { nairaToKobo } from "@/lib/format/money"
import type { FormValues } from "./schema"

/** The form's segment as the API's product category. */
const CATEGORY = { retail: "RETAIL", sme: "SME" } as const

/**
 * An API loan product in the shape the intake form already works with: kobo amounts, the rate in basis points.
 * The API has no product fees yet, so there are none.
 */
function toIntakeProduct(product: LoanProduct): Product {
  return {
    id: product.id,
    code: product.code,
    name: product.name,
    segment: product.category === "SME" ? "sme" : "retail",
    // "3.50" (% a month) → 350 basis points.
    monthlyRateBps: Math.round(Number(product.interest_rate) * 100),
    fees: [],
    minAmount: nairaToKobo(Number(product.min_amount)),
    maxAmount: nairaToKobo(Number(product.max_amount)),
    minTenorMonths: product.min_tenor_months,
    maxTenorMonths: product.max_tenor_months,
    active: product.is_active,
  }
}

/** The active loan products for the chosen segment, from the API. 100 is the API's page limit. */
export function useIntakeProducts(segment: FormValues["segment"]) {
  const { data, isPending, isError } = useLoanProducts({
    category: [CATEGORY[segment]],
    is_active: true,
    page_size: 100,
  })
  const products = data?.results.map(toIntakeProduct) ?? []
  return { products, isPending, isError }
}
