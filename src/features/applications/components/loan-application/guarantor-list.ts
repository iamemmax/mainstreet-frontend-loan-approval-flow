import type { UseFormGetValues, UseFormSetValue } from "react-hook-form"
import type { GuarantorValues, LoanApplicationFormValues } from "./schema"

type FormAccess = {
  getValues: UseFormGetValues<LoanApplicationFormValues>
  setValue: UseFormSetValue<LoanApplicationFormValues>
}

/**
 * An owned item once guarantor `removed` is gone: one that named them keeps its guarantor owner but loses the name,
 * so the officer picks again; one that named a later guarantor follows them down a place.
 */
function withGuarantorRemoved<Item extends { guarantor: number | null }>(item: Item, removed: number): Item {
  if (item.guarantor === null || item.guarantor < removed) return item
  if (item.guarantor === removed) return { ...item, guarantor: null }
  return { ...item, guarantor: item.guarantor - 1 }
}

/**
 * Re-points the collateral and documents once guarantor `index` is removed. The guarantor itself is removed by the
 * caller: on the step, through its field array, so the list on screen stays in step.
 */
export function unlinkGuarantor({ getValues, setValue }: FormAccess, index: number) {
  const options = { shouldDirty: true }
  setValue(
    "collaterals",
    getValues("collaterals").map((item) => withGuarantorRemoved(item, index)),
    options,
  )
  setValue(
    "documents",
    getValues("documents").map((item) => withGuarantorRemoved(item, index)),
    options,
  )
}

/** Removes every guarantor, unlinking them last first so each step re-points what's owned. */
export function removeAllGuarantors(form: FormAccess) {
  for (let index = form.getValues("guarantors").length - 1; index >= 0; index -= 1) {
    unlinkGuarantor(form, index)
  }
  form.setValue("guarantors", [], { shouldDirty: true })
}

/** True when anything has been typed for any guarantor, so skipping would throw it away. */
export function hasGuarantorDetails(guarantors: GuarantorValues[]): boolean {
  for (const guarantor of guarantors) {
    for (const [field, value] of Object.entries(guarantor)) {
      if (field !== "record_id" && typeof value === "string" && value.trim() !== "") return true
    }
  }
  return false
}
