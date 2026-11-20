"use client"

import { FormCard } from "@/components/shared/form-card"
import type { Product } from "@/features/admin/types"
import { formatNaira, nairaToKobo, pluralize } from "@/lib/format/money"
import type { LoanApplicationFormValues } from "./schema"

interface ReviewStepProps {
  values: LoanApplicationFormValues
  product: Product | undefined
}

/** A person's full name, or a dash before it's typed. */
function nameOf(person: { first_name: string; middle_name: string; last_name: string }) {
  return [person.first_name, person.middle_name, person.last_name].filter(Boolean).join(" ") || "—"
}

/** Everything about to be sent, grouped, so the officer can check it before submitting. */
export function ReviewStep({ values, product }: ReviewStepProps) {
  const { loan, loan_applicant: applicant } = values
  const fileCount = values.documents.length + values.statements.length
  const groups: { title: string; facts: [string, string][] }[] = [
    {
      title: "Loan",
      facts: [
        ["Segment", values.segment === "SME" ? "SME" : "Retail"],
        ["Product", product?.name ?? "—"],
        ["Amount", loan.amount ? formatNaira(nairaToKobo(Number(loan.amount))) : "—"],
        ["Tenor", loan.tenor_months ? `${loan.tenor_months} months` : "—"],
        ["Rate", product ? `${(product.monthlyRateBps / 100).toFixed(2)}% a month, flat` : "—"],
        ["Purpose", loan.purpose || "—"],
      ],
    },
    {
      title: "Applicant",
      facts: [
        ["Name", nameOf(applicant)],
        ["Account", applicant.account_number ? `${applicant.account_number} · ${applicant.account_name}` : "—"],
        ["Phone", applicant.phone || "—"],
        ["Email", applicant.email || "—"],
        ["State", applicant.state || "—"],
      ],
    },
    {
      title: "Parties and security",
      facts: [
        ["Next of kin", nameOf(values.next_of_kin)],
        ["Guarantors", values.guarantors.map(nameOf).join(", ")],
        ["Collateral", pluralize(values.collaterals.length, "item")],
        ["Files", pluralize(fileCount, "file")],
      ],
    },
  ]

  return (
    <>
      {groups.map((group) => (
        <FormCard key={group.title} title={group.title}>
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {group.facts.map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="mt-0.5 text-sm font-medium break-words">{value}</dd>
              </div>
            ))}
          </dl>
        </FormCard>
      ))}
      <p className="text-sm text-muted-foreground">
        Submitting books the application. You can&apos;t change it here afterwards.
      </p>
    </>
  )
}
