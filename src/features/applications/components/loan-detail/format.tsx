import { MaskedValue } from "@/components/shared/masked-value"
import type { Guarantor } from "@/features/api/types/loans/loans.types"
import { formatNaira, nairaToKobo } from "@/lib/format/money"

/** A naira decimal string from the API, e.g. "1500000.00" → "₦1,500,000"; a dash for none. */
export function naira(amount: string | null) {
  return amount === null ? "—" : formatNaira(nairaToKobo(Number(amount)))
}

/** A person's full name: first, middle (when they have one) and last. */
export function nameOf(person: { first_name: string; middle_name?: string; last_name: string }) {
  return [person.first_name, person.middle_name, person.last_name].filter(Boolean).join(" ")
}

/** "VICTORIA JOEL" → "Victoria Joel"; names as the BVN record holds them are often all capitals. */
export function titleCase(name: string) {
  return name
    .toLowerCase()
    .replace(/(^|[\s'-])(\p{L})/gu, (_, before: string, letter: string) => before + letter.toUpperCase())
}

/** A BVN hidden behind the eye, in a fixed-width face; a dash when there's none. */
export function Masked({ value }: { value: string }) {
  if (!value) return <span>—</span>
  return <MaskedValue value={value} kind="bvn" className="font-mono text-[14px]" />
}

/** "Borrower", or "Guarantor 2 · Ada Obi" for a guarantor-owned item. */
export function ownerName(
  item: { owner: string; owner_label: string; guarantor: number | null },
  guarantors: Guarantor[],
) {
  if (item.owner !== "GUARANTOR" || item.guarantor === null) return item.owner_label
  const guarantor = guarantors.find((candidate) => candidate.position === item.guarantor)
  return guarantor ? `Guarantor ${item.guarantor + 1} · ${nameOf(guarantor)}` : `Guarantor ${item.guarantor + 1}`
}
