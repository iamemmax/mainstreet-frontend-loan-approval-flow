"use client"

import { Plus, Trash2 } from "lucide-react"
import { Controller, useFieldArray, useFormContext, useWatch } from "react-hook-form"
import { SegmentedControl } from "@/components/shared/segmented-control"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import type { FeeKind, OfferLetter } from "../../types/offer-letter"
import { amountOf, feeText } from "../../utils/letter-figures"
import { FIELD_INPUT } from "./letter-fields"

const KIND_OPTIONS: { value: FeeKind; label: string }[] = [
  { value: "percent", label: "% of amount" },
  { value: "amount", label: "₦ fixed" },
  { value: "text", label: "Text" },
]

/** What goes in a charge's value box, by how it's worked out. */
const VALUE_PLACEHOLDER: Record<FeeKind, string> = {
  percent: "1.5",
  amount: "2000",
  text: "1% flat per month on unpaid instalments",
}

/** The unit shown inside the value box. */
const VALUE_SUFFIX: Record<FeeKind, string | null> = { percent: "%", amount: null, text: null }

/**
 * The letter's fees and charges as cards: what each is called, how it's worked out, its value, and how it will
 * print. A percent prints with its naira sum from the amount, so it follows when the amount changes.
 */
export function FeesEditor() {
  const { control, register, formState } = useFormContext<OfferLetter>()
  const fees = useFieldArray({ control, name: "fees" })
  const values = useWatch({ control, name: "fees" })
  const amount = amountOf({ amount: useWatch({ control, name: "amount" }) ?? "" })

  return (
    <div className="space-y-3">
      {fees.fields.map((field, index) => {
        const fee = values?.[index] ?? { label: "", kind: "percent" as const, value: "" }
        const error = formState.errors.fees?.[index]?.value?.message
        const suffix = VALUE_SUFFIX[fee.kind]
        return (
          <div key={field.id} className="rounded-xl border bg-card p-3.5 shadow-[0_1px_2px_0_rgb(16_24_40/0.04)]">
            <div className="flex items-center gap-2">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/[0.08] text-[11px] font-semibold text-primary tabular-nums">
                {index + 1}
              </span>
              <Input
                aria-label={`Charge ${index + 1}`}
                placeholder="What the charge is called"
                className={cn(FIELD_INPUT, "h-9 font-medium")}
                {...register(`fees.${index}.label`)}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-9 shrink-0 text-muted-foreground hover:text-destructive"
                aria-label={`Remove charge ${index + 1}`}
                onClick={() => fees.remove(index)}
              >
                <Trash2 aria-hidden />
              </Button>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2 pl-8">
              <Controller
                control={control}
                name={`fees.${index}.kind`}
                render={({ field: kindField }) => (
                  <SegmentedControl
                    aria-label="Worked out as"
                    options={KIND_OPTIONS}
                    value={kindField.value}
                    onChange={kindField.onChange}
                  />
                )}
              />
              <div className="relative min-w-32 flex-1">
                <Input
                  aria-label="Value"
                  aria-invalid={error ? true : undefined}
                  placeholder={VALUE_PLACEHOLDER[fee.kind]}
                  inputMode={fee.kind === "text" ? undefined : "decimal"}
                  className={cn(FIELD_INPUT, "h-9", suffix && "pr-8")}
                  {...register(`fees.${index}.value`)}
                />
                {suffix && (
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground">
                    {suffix}
                  </span>
                )}
              </div>
            </div>
            <p className={cn("mt-2 pl-8 text-xs", error ? "text-destructive" : "text-muted-foreground")}>
              {error ?? (
                <>
                  Prints as <span className="font-medium text-foreground">{feeText(fee, amount) || "—"}</span>
                </>
              )}
            </p>
          </div>
        )
      })}
      <Button
        type="button"
        variant="outline"
        className="w-full border-dashed"
        onClick={() => fees.append({ label: "", kind: "percent", value: "" })}
      >
        <Plus aria-hidden /> Add a charge
      </Button>
    </div>
  )
}
