"use client"

import { useWatch } from "react-hook-form"
import { MoneyText } from "@/components/shared/money-text"
import type { CollateralAppraisal } from "@/features/api/types/loans/appraisal-analysis.types"
import { nairaToKobo } from "@/lib/format/money"
import { amountOf } from "../../../../utils/credit-analysis"
import { AnalysisInput } from "./fields"
import type { AppraisalFormValues } from "./schema"
import { SHEET_HEAD, SHEET_TOTAL } from "./sheet-section"

const COLUMNS = ["Collateral", "Address", "Chassis no.", "Registration no.", "Colour", "Year", "Forced-sale value (₦)"]

/** Vehicles carry chassis and registration numbers; other collateral leaves those columns empty. */
function isVehicle(collateralType: string): boolean {
  return collateralType.startsWith("VEHICLE")
}

/** Who pledged it: the borrower, or the guarantor by name. */
function ownerOf(collateral: CollateralAppraisal): string {
  if (collateral.owner === "GUARANTOR") return collateral.guarantor_name || "Guarantor"
  return "Client"
}

/** The forced-sale values typed so far plus the stock hypothecated: the collateral valuation, live as it's typed. */
function totalValuation(values: AppraisalFormValues): number {
  let total = amountOf(values.appraisal?.stock_hypothecation_value ?? "")
  for (const collateral of values.collaterals ?? []) total += amountOf(collateral.forced_sale_value)
  return total
}

/**
 * The application's collateral with the address and forced-sale value the analyst puts on each and each vehicle's
 * particulars, then any stock hypothecated on top. Only collateral with a forced-sale value counts towards collateral cover.
 */
export function SecurityTable({ collaterals }: { collaterals: CollateralAppraisal[] }) {
  const values = useWatch() as AppraisalFormValues
  const total = totalValuation(values)
  const stockHypothecation = amountOf(values.appraisal?.stock_hypothecation_value ?? "")
  return (
    <div className="overflow-x-auto rounded-xl border border-border/80">
      <table className="w-full min-w-[68rem] text-sm">
        <thead className={`${SHEET_HEAD} text-left`}>
          <tr>
            {COLUMNS.map((column) => (
              <th
                key={column}
                scope="col"
                className="px-2 py-2 font-medium first:pl-3 last:w-40 last:pr-3 last:text-right"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/70">
          {collaterals.length === 0 && (
            <tr>
              <td colSpan={COLUMNS.length} className="px-3 py-4 text-muted-foreground">
                No collateral on this application.
              </td>
            </tr>
          )}
          {collaterals.map((collateral, index) => {
            const path = `collaterals.${index}` as const
            return (
              <tr key={collateral.id} className="align-top">
                <td className="min-w-40 py-2 pr-2 pl-3">
                  <span className="block font-medium">{collateral.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {ownerOf(collateral)} · {collateral.collateral_type_label} · estimated{" "}
                    <MoneyText value={nairaToKobo(Number(collateral.estimated_value) || 0)} />
                  </span>
                </td>
                <td className="min-w-48 px-2 py-1.5">
                  <AnalysisInput name={`${path}.address`} label={`${collateral.name} address`} />
                </td>
                {isVehicle(collateral.collateral_type) ? (
                  <>
                    <td className="min-w-44 px-2 py-1.5">
                      <AnalysisInput name={`${path}.chassis_number`} label="Chassis number" />
                    </td>
                    <td className="min-w-32 px-2 py-1.5">
                      <AnalysisInput name={`${path}.registration_number`} label="Registration number" />
                    </td>
                    <td className="min-w-28 px-2 py-1.5">
                      <AnalysisInput name={`${path}.colour`} label="Colour" />
                    </td>
                    <td className="w-24 min-w-24 px-2 py-1.5">
                      <AnalysisInput name={`${path}.year`} label="Year" kind="digits" />
                    </td>
                  </>
                ) : (
                  <td colSpan={4} className="px-2 py-2 text-xs text-muted-foreground">
                    {collateral.description || "—"}
                  </td>
                )}
                <td className="py-1.5 pr-3 pl-2">
                  <AnalysisInput
                    name={`${path}.forced_sale_value`}
                    label={`${collateral.name} forced-sale value`}
                    kind="amount"
                    className="text-right"
                  />
                </td>
              </tr>
            )
          })}
          <tr className="align-top">
            <td colSpan={6} className="py-2 pr-2 pl-3">
              <span className="block font-medium">Stock hypothecation</span>
              <span className="text-xs text-muted-foreground">
                Client / guarantor · stock pledged on top of the collateral above, entered under Appraisal and
                parameters
              </span>
            </td>
            <td className="py-2 pr-3 pl-2 text-right tabular-nums">
              <MoneyText value={nairaToKobo(stockHypothecation)} />
            </td>
          </tr>
        </tbody>
        <tfoot className={SHEET_TOTAL}>
          <tr>
            <th scope="row" colSpan={6} className="px-3 py-2 text-left">
              Total collateral valuation
            </th>
            <td className="py-2 pr-3 pl-2 text-right tabular-nums">
              <MoneyText value={nairaToKobo(total)} />
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
