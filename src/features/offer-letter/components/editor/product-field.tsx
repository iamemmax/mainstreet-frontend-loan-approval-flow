"use client"

import { Controller, useFormContext } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useLoanProducts } from "@/features/api/loan-products/list-loan-products"
import { cn } from "@/lib/utils"
import type { OfferLetter } from "../../types/offer-letter"
import { FIELD_INPUT, FieldShell } from "./letter-fields"

/** The active products' names in capitals, as the letter prints them, with the letter's own kept if it's gone. */
function productNames(names: string[], current: string): string[] {
  const options = names.map((name) => name.toUpperCase())
  if (current && !options.includes(current)) options.unshift(current)
  return options
}

/** The loan product, picked from the bank's active products. */
export function ProductField() {
  const { control } = useFormContext<OfferLetter>()
  const products = useLoanProducts({ page_size: 100, is_active: true })
  const names = products.data?.results.map((product) => product.name) ?? []

  return (
    <FieldShell name="loanProduct" label="Loan product">
      <Controller
        control={control}
        name="loanProduct"
        render={({ field }) => (
          <Select value={field.value} onValueChange={field.onChange} disabled={products.isPending}>
            <SelectTrigger id="loanProduct" className={cn(FIELD_INPUT, "w-full")} onBlur={field.onBlur}>
              <SelectValue placeholder={products.isPending ? "Loading products…" : "Choose a product"} />
            </SelectTrigger>
            <SelectContent>
              {productNames(names, field.value).map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
      {products.isError && (
        <p className="text-xs text-destructive">
          Couldn&apos;t load the products.{" "}
          <Button type="button" variant="link" className="h-auto p-0 text-xs" onClick={() => void products.refetch()}>
            Try again
          </Button>
        </p>
      )}
    </FieldShell>
  )
}
