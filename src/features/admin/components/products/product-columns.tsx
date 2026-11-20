"use client"

import type { ColumnDef } from "@tanstack/react-table"
import { toast } from "sonner"
import { ToneBadge } from "@/components/shared/status-badge"
import { usePatchLoanProduct } from "@/features/api/loan-products/patch-loan-product"
import type { LoanProduct } from "@/features/api/types/loan-products/loan-products.types"
import { formatNaira, formatPercent, nairaToKobo } from "@/lib/format/money"
import { ActiveToggle } from "../active-toggle"
import { LastChanged } from "../last-changed"
import { ProductRowActions } from "./product-row-actions"

/** A naira decimal string from the API, shown short: "2000000.00" → "₦2M". */
function compactNaira(naira: string) {
  return formatNaira(nairaToKobo(Number(naira)), "compact")
}

/** Switches a product on or off for new applications. */
function ProductActiveToggle({ product }: { product: LoanProduct }) {
  const { mutate: patchProduct, isPending } = usePatchLoanProduct()
  const onChange = (is_active: boolean) =>
    patchProduct(
      { id: product.id, patch: { is_active } },
      { onSuccess: () => toast.success(`${product.name} ${is_active ? "switched on" : "switched off"}`) },
    )
  return <ActiveToggle name={product.name} isActive={product.is_active} isPending={isPending} onChange={onChange} />
}

export const productColumns: ColumnDef<LoanProduct>[] = [
  {
    id: "name",
    header: "Product",
    cell: ({ row: { original: product } }) => (
      <div className="min-w-0">
        <div className="font-medium">{product.name}</div>
        <div className="font-mono text-xs text-muted-foreground">{product.code}</div>
      </div>
    ),
    meta: { skeletonWidth: "w-40" },
  },
  {
    id: "category",
    header: "Category",
    cell: ({ row: { original: product } }) => (
      <ToneBadge tone={product.category === "SME" ? "accent" : "info"}>{product.category_label}</ToneBadge>
    ),
  },
  {
    id: "interest_rate",
    header: "Rate",
    cell: ({ row: { original: product } }) => (
      <span className="tabular whitespace-nowrap">
        {formatPercent(Number(product.interest_rate) / 100, 2)}
        <span className="text-muted-foreground"> a month</span>
      </span>
    ),
    meta: { align: "right" },
  },
  {
    id: "amount",
    header: "Amount",
    cell: ({ row: { original: product } }) => (
      <span className="tabular whitespace-nowrap">
        {compactNaira(product.min_amount)} – {compactNaira(product.max_amount)}
      </span>
    ),
    meta: { align: "right", className: "hidden md:table-cell" },
  },
  {
    id: "tenor",
    header: "Tenor",
    cell: ({ row: { original: product } }) => (
      <span className="tabular whitespace-nowrap">
        {product.min_tenor_months}–{product.max_tenor_months} months
      </span>
    ),
    meta: { align: "right", className: "hidden md:table-cell" },
  },
  {
    id: "is_active",
    header: "Status",
    cell: ({ row }) => <ProductActiveToggle product={row.original} />,
  },
  {
    id: "updated_at",
    header: "Last changed",
    cell: ({ row }) => <LastChanged updatedAt={row.original.updated_at} updatedBy={row.original.updated_by} />,
    meta: { className: "hidden lg:table-cell" },
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => <ProductRowActions product={row.original} />,
    meta: { className: "w-12" },
  },
]
