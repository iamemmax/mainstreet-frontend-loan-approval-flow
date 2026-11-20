"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { BriefcaseBusiness, Loader2 } from "lucide-react"
import { useForm, type Control } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { MODAL_CONTENT, ModalBody, ModalFooter, ModalHeader } from "@/components/shared/modal"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import type { WorkType } from "@/features/api/types/work-types/work-types.types"
import { useCreateWorkType } from "@/features/api/work-types/create-work-type"
import { useUpdateWorkType } from "@/features/api/work-types/update-work-type"
import { ActiveField } from "../active-field"
import { useSectorOptions } from "./sector-options"

const workTypeFormSchema = z.object({
  sector_id: z.string().min(1, "Choose a sector"),
  name: z.string().trim().min(1, "Enter a name").max(150, "Keep the name under 150 characters"),
  description: z.string().trim().max(255, "Keep the description under 255 characters"),
  is_active: z.boolean(),
})

type WorkTypeFormValues = z.infer<typeof workTypeFormSchema>

const EMPTY_WORK_TYPE: WorkTypeFormValues = { sector_id: "", name: "", description: "", is_active: true }

/** An existing type of work as form values. */
function workTypeToForm(workType: WorkType): WorkTypeFormValues {
  return {
    sector_id: workType.sector.id,
    name: workType.name,
    description: workType.description,
    is_active: workType.is_active,
  }
}

interface WorkTypeFormDialogProps {
  /** The type of work to edit; leave out to create one. */
  workType?: WorkType
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Create or edit a type of work within a sector. */
export function WorkTypeFormDialog({ workType, open, onOpenChange }: WorkTypeFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={MODAL_CONTENT}>
        {/* Mounted only while open, so the form always starts from the current values. */}
        {open && <WorkTypeForm workType={workType} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

/** The type-of-work form inside the dialog. */
function WorkTypeForm({ workType, onDone }: { workType?: WorkType; onDone: () => void }) {
  const form = useForm<WorkTypeFormValues>({
    resolver: zodResolver(workTypeFormSchema),
    defaultValues: workType ? workTypeToForm(workType) : EMPTY_WORK_TYPE,
  })
  const { mutate: createWorkType, isPending: isCreating } = useCreateWorkType()
  const { mutate: updateWorkType, isPending: isUpdating } = useUpdateWorkType()
  const isPending = isCreating || isUpdating

  /** Confirms the save and closes the dialog. */
  const finish = (message: string) => {
    toast.success(message)
    onDone()
  }

  const onSubmit = (values: WorkTypeFormValues) => {
    if (workType) {
      updateWorkType({ id: workType.id, input: values }, { onSuccess: (saved) => finish(`${saved.name} saved`) })
      return
    }
    createWorkType(values, { onSuccess: (saved) => finish(`${saved.name} added to ${saved.sector.name}`) })
  }

  return (
    <>
      <ModalHeader
        icon={BriefcaseBusiness}
        title={workType ? `Edit ${workType.name}` : "New type of work"}
        description="What an applicant does within a sector, e.g. Retail shop under Trade."
      />
      <Form {...form}>
        <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
          <ModalBody className="grid grid-cols-2 items-start gap-4">
            <SectorField control={form.control} current={workType?.sector} />
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="col-span-2 sm:col-span-1">
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="e.g. Retail shop" />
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
                    <Textarea {...field} rows={3} placeholder="e.g. A shop selling goods to the public" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <ActiveField
              control={form.control}
              name="is_active"
              description="Only active types of work can be chosen on new applications."
            />
          </ModalBody>
          <ModalFooter>
            <Button type="button" variant="outline" onClick={onDone} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || (!!workType && !form.formState.isDirty)}>
              {isPending && <Loader2 className="animate-spin" aria-hidden />}
              {workType ? "Save changes" : "Add type of work"}
            </Button>
          </ModalFooter>
        </form>
      </Form>
    </>
  )
}

/** The sector picker: active sectors, plus the current one when editing, even if it has since been switched off. */
function SectorField({ control, current }: { control: Control<WorkTypeFormValues>; current?: WorkType["sector"] }) {
  const { options, isPending, isError } = useSectorOptions({ activeOnly: true })
  const choices = withCurrent(options, current)
  return (
    <FormField
      control={control}
      name="sector_id"
      render={({ field }) => (
        <FormItem className="col-span-2 sm:col-span-1">
          <FormLabel>Sector</FormLabel>
          <Select value={field.value} onValueChange={field.onChange} disabled={isPending || isError}>
            <FormControl>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={sectorPlaceholder(isPending, isError)} />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {choices.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

/** The options, with the current sector added if it isn't among them. */
function withCurrent(options: { value: string; label: string }[], current?: WorkType["sector"]) {
  if (!current || options.some((option) => option.value === current.id)) return options
  return [{ value: current.id, label: current.name }, ...options]
}

/** What the sector picker says before one is chosen. */
function sectorPlaceholder(isPending: boolean, isError: boolean) {
  if (isPending) return "Loading sectors…"
  if (isError) return "Couldn't load sectors"
  return "Choose a sector"
}
