"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Building2, Loader2 } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { MODAL_CONTENT, ModalBody, ModalFooter, ModalHeader } from "@/components/shared/modal"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useCreateBranch } from "@/features/api/branches/create-branch"
import { useUpdateBranch } from "@/features/api/branches/update-branch"
import type { Branch } from "@/features/api/types/branches/branches.types"
import { ActiveField } from "../active-field"
import { RegionField } from "./region-field"

const branchFormSchema = z.object({
  name: z.string().trim().min(1, "Enter the branch's name").max(150, "Keep the name under 150 characters"),
  region_id: z.string().min(1, "Choose the branch's region"),
  address: z.string().trim().max(255, "Keep the address under 255 characters"),
  is_active: z.boolean(),
})

export type BranchFormValues = z.infer<typeof branchFormSchema>

const EMPTY_BRANCH: BranchFormValues = { name: "", region_id: "", address: "", is_active: true }

const TEXT_FIELDS: { name: "name" | "address"; label: string; placeholder: string }[] = [
  { name: "name", label: "Name", placeholder: "e.g. Ikorodu" },
  { name: "address", label: "Address", placeholder: "e.g. 12 Lagos Road, Ikorodu" },
]

interface BranchFormDialogProps {
  /** The branch to edit; leave out to create one. */
  branch?: Branch
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Create or edit a branch. */
export function BranchFormDialog({ branch, open, onOpenChange }: BranchFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={MODAL_CONTENT}>
        {/* Mounted only while open, so the form always starts from the branch's current values. */}
        {open && <BranchForm branch={branch} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

/** The branch form inside the dialog. */
function BranchForm({ branch, onDone }: { branch?: Branch; onDone: () => void }) {
  const form = useForm<BranchFormValues>({
    resolver: zodResolver(branchFormSchema),
    defaultValues: branch
      ? { name: branch.name, region_id: branch.region?.id ?? "", address: branch.address, is_active: branch.is_active }
      : EMPTY_BRANCH,
  })
  const { mutate: createBranch, isPending: isCreating } = useCreateBranch()
  const { mutate: updateBranch, isPending: isUpdating } = useUpdateBranch()
  const isPending = isCreating || isUpdating

  /** Confirms the save and closes the dialog. */
  const finish = (message: string) => {
    toast.success(message)
    onDone()
  }

  const onSubmit = (values: BranchFormValues) => {
    if (branch) {
      updateBranch({ id: branch.id, input: values }, { onSuccess: (saved) => finish(`${saved.name} saved`) })
      return
    }
    createBranch(values, { onSuccess: (saved) => finish(`${saved.name} added`) })
  }

  return (
    <>
      <ModalHeader
        icon={Building2}
        title={branch ? `Edit ${branch.name}` : "New branch"}
        description="Staff work from a branch, and its applications are booked there. Every branch is in a region."
      />
      <Form {...form}>
        <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
          <ModalBody className="grid grid-cols-2 items-start gap-4">
            {TEXT_FIELDS.map(({ name, label, placeholder }) => (
              <FormField
                key={name}
                control={form.control}
                name={name}
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>{label}</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder={placeholder} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ))}
            <RegionField control={form.control} />
            <ActiveField
              control={form.control}
              name="is_active"
              description="Only active branches take new applications and new staff."
            />
          </ModalBody>
          <ModalFooter>
            <Button type="button" variant="outline" onClick={onDone} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || (!!branch && !form.formState.isDirty)}>
              {isPending && <Loader2 className="animate-spin" aria-hidden />}
              {branch ? "Save changes" : "Add branch"}
            </Button>
          </ModalFooter>
        </form>
      </Form>
    </>
  )
}
