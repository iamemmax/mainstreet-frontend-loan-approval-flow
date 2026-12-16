import { z } from "zod"
import { FACILITY_STATUSES, LOAN_CLASSIFICATIONS } from "@/features/api/schemas/loans/appraisal-analysis.schema"

/** An optional figure: blank, or a number. Amounts may carry the separators the input adds. */
const optionalNumber = z.string().refine((value) => value === "" || Number.isFinite(Number(value.replace(/,/g, ""))), {
  message: "Enter a number",
})

/** A required amount. */
const requiredAmount = optionalNumber.refine((value) => value !== "", { message: "Required" })

/** A percent between 0 and 100, or blank. */
const optionalPercent = optionalNumber.refine((value) => value === "" || Number(value) <= 100, {
  message: "At most 100",
})

/** Whole months from 1 to 600, or blank. */
const optionalTenor = z.string().refine((value) => value === "" || (Number(value) >= 1 && Number(value) <= 600), {
  message: "1 to 600 months",
})

/** One loan in a credit history table. `id` is the saved record's; new rows have none. */
const borrowingRowSchema = z.object({
  id: z.string().optional(),
  /** Only other lenders' loans name one. */
  institution: z.string().trim().max(150, "Keep it under 150 characters"),
  /** ISO date, or blank. */
  start_date: z.string(),
  end_date: z.string(),
  amount: requiredAmount,
  monthly_rental: requiredAmount,
  tenor_months: optionalTenor,
  outstanding_balance: requiredAmount,
  classification: z.union([z.enum(LOAN_CLASSIFICATIONS), z.literal("")]),
  /** Mainstreet's loans only. */
  status: z.union([z.enum(FACILITY_STATUSES), z.literal("")]),
})

/** Other lenders' loans must say whose they are. */
const externalRowSchema = borrowingRowSchema.refine((row) => row.institution !== "", {
  message: "Name the bank or lender",
  path: ["institution"],
})

/** One bank account's six months in the turnover table. */
const turnoverAccountSchema = z.object({
  bank_name: z.string().trim().min(1, "Name the bank").max(150, "Keep it under 150 characters"),
  account_number: z.string().max(20, "At most 20 digits"),
  months: z.array(
    z.object({
      /** "2026-05". */
      month: z.string(),
      inflow: optionalNumber,
      transaction_count: optionalNumber,
    }),
  ),
})

/** One collateral's forced-sale value, address and vehicle particulars. */
const collateralRowSchema = z.object({
  id: z.string(),
  forced_sale_value: optionalNumber,
  address: z.string().max(255, "At most 255 characters"),
  chassis_number: z.string().max(50, "At most 50 characters"),
  registration_number: z.string().max(30, "At most 30 characters"),
  colour: z.string().max(30, "At most 30 characters"),
  year: z.string().refine((value) => value === "" || (Number(value) >= 1900 && Number(value) <= 2100), {
    message: "A year from 1900",
  }),
})

/** The credit analyst's appraisal form: every section the appraisal-analysis endpoint takes. */
export const appraisalFormSchema = z.object({
  appraisal: z.object({
    cash_at_bank: optionalNumber,
    stock: optionalNumber,
    prepayment: optionalNumber,
    fixed_assets: optionalNumber,
    profit_margin_percent: optionalPercent,
    monthly_expenses: optionalNumber,
    recommended_amount: optionalNumber.refine((value) => value === "" || Number(value.replace(/,/g, "")) > 0, {
      message: "More than 0",
    }),
    interest_rate: optionalPercent,
    tenor_months: optionalTenor,
    stock_hypothecation_value: optionalNumber,
  }),
  internal_borrowings: z.array(borrowingRowSchema).max(20, "At most 20 loans"),
  external_borrowings: z.array(externalRowSchema).max(20, "At most 20 loans"),
  accounts: z.array(turnoverAccountSchema),
  collaterals: z.array(collateralRowSchema),
})

export type AppraisalFormValues = z.infer<typeof appraisalFormSchema>

export type BorrowingRow = AppraisalFormValues["internal_borrowings"][number]

export type TurnoverAccountRow = AppraisalFormValues["accounts"][number]
