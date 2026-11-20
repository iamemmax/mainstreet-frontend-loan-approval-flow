"use client"

import { useLoanProductActivity } from "@/features/api/loan-products/loan-product-activity"
import type { LoanProduct } from "@/features/api/types/loan-products/loan-products.types"
import { RecordActivitySheet } from "../activity/record-activity-sheet"

interface ProductActivitySheetProps {
  product: LoanProduct
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** A product's history, newest first: who created, changed, switched on or off. */
export function ProductActivitySheet({ product, open, onOpenChange }: ProductActivitySheetProps) {
  const activity = useLoanProductActivity(product.id, { enabled: open })
  return (
    <RecordActivitySheet
      title={`${product.name} history`}
      description={`Every change to ${product.code}, newest first.`}
      activity={activity}
      open={open}
      onOpenChange={onOpenChange}
    />
  )
}
