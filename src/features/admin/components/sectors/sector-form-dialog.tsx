"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Factory, Loader2 } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { MODAL_CONTENT, ModalBody, ModalFooter, ModalHeader } from "@/components/shared/modal"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useCreateSector } from "@/features/api/sectors/create-sector"
import { useUpdateSector } from "@/features/api/sectors/update-sector"
import type { Sector } from "@/features/api/types/sectors/sectors.types"
import { ActiveField } from "../active-field"

const sectorFormSchema = z.object({
  name: z.string().trim().min(1, "Enter the sector's name").max(150, "Keep the name under 150 characters"),
  description: z.string().trim().max(255, "Keep the description under 255 characters"),
  is_active: z.boolean(),
})

type SectorFormValues = z.infer<typeof sectorFormSchema>

const EMPTY_SECTOR: SectorFormValues = { name: "", description: "", is_active: true }

interface SectorFormDialogProps {
  /** The sector to edit; leave out to create one. */
  sector?: Sector
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Create or edit a business sector. */
export function SectorFormDialog({ sector, open, onOpenChange }: SectorFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={MODAL_CONTENT}>
        {/* Mounted only while open, so the form always starts from the sector's current values. */}
        {open && <SectorForm sector={sector} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

/** The sector form inside the dialog. */
function SectorForm({ sector, onDone }: { sector?: Sector; onDone: () => void }) {
  const form = useForm<SectorFormValues>({
    resolver: zodResolver(sectorFormSchema),
    defaultValues: sector
      ? { name: sector.name, description: sector.description, is_active: sector.is_active }
      : EMPTY_SECTOR,
  })
  const { mutate: createSector, isPending: isCreating } = useCreateSector()
  const { mutate: updateSector, isPending: isUpdating } = useUpdateSector()
  const isPending = isCreating || isUpdating

  /** Confirms the save and closes the dialog. */
  const finish = (message: string) => {
    toast.success(message)
    onDone()
  }

  const onSubmit = (values: SectorFormValues) => {
    if (sector) {
      updateSector({ id: sector.id, input: values }, { onSuccess: (saved) => finish(`${saved.name} saved`) })
      return
    }
    createSector(values, { onSuccess: (saved) => finish(`${saved.name} added`) })
  }

  return (
    <>
      <ModalHeader
        icon={Factory}
        title={sector ? `Edit ${sector.name}` : "New sector"}
        description="A line of business, e.g. Trade or Agriculture. Types of work sit under it."
      />
      <Form {...form}>
        <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
          <ModalBody className="grid grid-cols-2 items-start gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="col-span-2">
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="e.g. Trade" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem className="col-span-2">
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={3} placeholder="e.g. Buying and selling goods" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <ActiveField
              control={form.control}
              name="is_active"
              description="Only active sectors can be chosen on new applications."
            />
          </ModalBody>
          <ModalFooter>
            <Button type="button" variant="outline" onClick={onDone} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || (!!sector && !form.formState.isDirty)}>
              {isPending && <Loader2 className="animate-spin" aria-hidden />}
              {sector ? "Save changes" : "Add sector"}
            </Button>
          </ModalFooter>
        </form>
      </Form>
    </>
  )
}
