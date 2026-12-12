"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, MapPinned } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { MODAL_CONTENT, ModalBody, ModalFooter, ModalHeader } from "@/components/shared/modal"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useCreateRegion } from "@/features/api/regions/create-region"
import { useUpdateRegion } from "@/features/api/regions/update-region"
import type { Region } from "@/features/api/types/regions/regions.types"

const regionFormSchema = z.object({
  name: z.string().trim().min(1, "Enter the region's name").max(150, "Keep the name under 150 characters"),
  description: z.string().trim().max(1000, "Keep it under 1,000 characters"),
})

type RegionFormValues = z.infer<typeof regionFormSchema>

const EMPTY_REGION: RegionFormValues = { name: "", description: "" }

interface RegionFormDialogProps {
  /** The region to edit; leave out to create one. */
  region?: Region
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Create or edit a region. Its code is made from the name when it's created and never changes. */
export function RegionFormDialog({ region, open, onOpenChange }: RegionFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={MODAL_CONTENT}>
        {/* Mounted only while open, so the form always starts from the region's current values. */}
        {open && <RegionForm region={region} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

/** The region form inside the dialog. */
function RegionForm({ region, onDone }: { region?: Region; onDone: () => void }) {
  const form = useForm<RegionFormValues>({
    resolver: zodResolver(regionFormSchema),
    defaultValues: region ? { name: region.name, description: region.description } : EMPTY_REGION,
  })
  const { mutate: createRegion, isPending: isCreating } = useCreateRegion()
  const { mutate: updateRegion, isPending: isUpdating } = useUpdateRegion()
  const isPending = isCreating || isUpdating

  /** Confirms the save and closes the dialog. */
  const finish = (message: string) => {
    toast.success(message)
    onDone()
  }

  const onSubmit = (values: RegionFormValues) => {
    if (region) {
      updateRegion({ id: region.id, input: values }, { onSuccess: (saved) => finish(`${saved.name} saved`) })
      return
    }
    createRegion(values, { onSuccess: (saved) => finish(`${saved.name} added as ${saved.code}`) })
  }

  return (
    <>
      <ModalHeader
        icon={MapPinned}
        title={region ? `Edit ${region.name}` : "New region"}
        description={region ? `Code ${region.code}` : "A code like RGN-LAG is made from the name. It never changes."}
      />
      <Form {...form}>
        <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
          <ModalBody className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="e.g. Lagos" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (optional)</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={3} placeholder="e.g. Branches on the mainland and the island" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </ModalBody>
          <ModalFooter>
            <Button type="button" variant="outline" onClick={onDone} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || (!!region && !form.formState.isDirty)}>
              {isPending && <Loader2 className="animate-spin" aria-hidden />}
              {region ? "Save changes" : "Add region"}
            </Button>
          </ModalFooter>
        </form>
      </Form>
    </>
  )
}
