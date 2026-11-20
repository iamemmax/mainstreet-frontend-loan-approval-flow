"use client"

import { useState } from "react"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { useDeleteLoanProduct } from "@/features/api/loan-products/delete-loan-product"
import type { LoanProduct } from "@/features/api/types/loan-products/loan-products.types"
import { RecordRowMenu } from "../record-row-menu"
import { ProductActivitySheet } from "./product-activity-sheet"
import { ProductFormDialog } from "./product-form-dialog"

type OpenPanel = "edit" | "history" | "delete" | null

/** The ⋯ menu on a product row: edit, see its history, delete. */
export function ProductRowActions({ product }: { product: LoanProduct }) {
  const [panel, setPanel] = useState<OpenPanel>(null)
  const { mutateAsync: deleteProduct } = useDeleteLoanProduct()
  const closeUnless = (next: boolean) => {
    if (!next) setPanel(null)
  }

  return (
    <>
      <RecordRowMenu
        name={product.name}
        onEdit={() => setPanel("edit")}
        onHistory={() => setPanel("history")}
        onDelete={() => setPanel("delete")}
      />

      <ProductFormDialog product={product} open={panel === "edit"} onOpenChange={closeUnless} />
      <ProductActivitySheet product={product} open={panel === "history"} onOpenChange={closeUnless} />
      <ConfirmDialog
        open={panel === "delete"}
        onOpenChange={closeUnless}
        tone="destructive"
        title={`Delete ${product.name}?`}
        description="It disappears from every list and can't be chosen for new applications. Its history is kept."
        confirmText={product.code}
        confirmLabel="Delete product"
        onConfirm={async () => {
          await deleteProduct(product.id)
          toast.success(`${product.name} deleted`)
        }}
      />
    </>
  )
}
