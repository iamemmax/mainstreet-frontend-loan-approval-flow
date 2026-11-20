import { CircleCheck, CircleDashed } from "lucide-react"
import { cn } from "@/lib/utils"
import { PASSWORD_RULES } from "../../schemas"
import type { PasswordFormValues } from "../../types"

const STRENGTH = [
  { label: "Too weak", bar: "bg-destructive" },
  { label: "Weak", bar: "bg-destructive" },
  { label: "Fair", bar: "bg-warning" },
  { label: "Good", bar: "bg-success" },
  { label: "Strong", bar: "bg-success" },
] as const

/** One line of the checklist and whether the new password meets it yet. */
export interface ChecklistItem {
  label: string
  ok: boolean
}

/** Each rule for the new password, ticked as it's met, plus "different" and "matching". */
export function checklistFor({
  current_password,
  new_password,
  confirm_password,
}: PasswordFormValues): ChecklistItem[] {
  return [
    ...PASSWORD_RULES.map((rule) => ({ label: rule.label, ok: rule.test(new_password) })),
    { label: "Different from your current password", ok: new_password.length > 0 && new_password !== current_password },
    { label: "Both new passwords match", ok: confirm_password.length > 0 && confirm_password === new_password },
  ]
}

/** Four bars that fill as the new password meets more of the rules, with a word for how strong it is. */
export function StrengthMeter({ password }: { password: string }) {
  const passed = PASSWORD_RULES.filter((rule) => rule.test(password)).length
  const strength = STRENGTH[password ? passed : 0]
  const shown = password.length > 0

  return (
    <div className="flex items-center gap-3" aria-live="polite">
      <div className="flex flex-1 gap-1" aria-hidden>
        {PASSWORD_RULES.map((rule, i) => (
          <span
            key={rule.id}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors duration-300",
              shown && i < passed ? strength.bar : "bg-muted",
            )}
          />
        ))}
      </div>
      <span className="w-16 text-right text-xs font-medium text-muted-foreground">{shown ? strength.label : ""}</span>
    </div>
  )
}

/** The live checklist for a new password: each rule, ticked as it's met. */
export function PasswordChecklist({ items, className }: { items: ChecklistItem[]; className?: string }) {
  return (
    <div className={cn("rounded-xl bg-muted/50 px-5 py-4", className)}>
      <div className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
        Your new password
      </div>
      <ul className="mt-3 space-y-2.5">
        {items.map((item) => (
          <li
            key={item.label}
            className={cn(
              "flex items-start gap-2 text-sm transition-colors",
              item.ok ? "text-foreground" : "text-muted-foreground",
            )}
          >
            {item.ok ? (
              <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
            ) : (
              <CircleDashed className="mt-0.5 size-4 shrink-0" aria-hidden />
            )}
            {item.label}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-muted-foreground">
        Don&apos;t use your name or email, and don&apos;t reuse a password from another site.
      </p>
    </div>
  )
}
