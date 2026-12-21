"use client"

import { useRef, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowLeft, ArrowRight, Eye, PenLine } from "lucide-react"
import { FormProvider, useForm, useWatch, type FieldErrors } from "react-hook-form"
import { SegmentedControl } from "@/components/shared/segmented-control"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { offerLetterFormSchema } from "../schemas/offer-letter-form"
import type { OfferLetter, OfferTemplate } from "../types/offer-letter"
import { letterFileName } from "../utils/letter-figures"
import { sectionsFor, type EditorSectionId, type EditorSectionInfo } from "./editor/editor-sections"
import { EditorSectionFields } from "./editor/letter-editor-form"
import { hasErrors, SectionNav } from "./editor/section-nav"
import { ExportPdfButton } from "./export-pdf-button"
import { LetterCopy } from "./letter-copy"
import { LetterDocument } from "./letter-document"

/** What a small screen shows: the fields, or the letter. */
type EditorView = "edit" | "preview"

const VIEW_OPTIONS: { value: EditorView; label: string }[] = [
  { value: "edit", label: "Edit" },
  { value: "preview", label: "Preview" },
]

/** The letter as it's being typed, plus its off-screen copy for exporting what's typed. */
function LivePreview({ template }: { template: OfferTemplate }) {
  const letter = useWatch<OfferLetter>() as OfferLetter
  const copyRef = useRef<HTMLDivElement>(null)
  return (
    <div className="mx-auto max-w-4xl space-y-3">
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Eye className="size-3.5" aria-hidden /> Live preview
        </span>
        <ExportPdfButton letterRef={copyRef} fileName={letterFileName(letter)} variant="outline" />
      </div>
      <LetterDocument template={template} letter={letter} />
      <LetterCopy ref={copyRef} template={template} letter={letter} />
    </div>
  )
}

/** The section's heading, then its fields, then Back and Next. */
function SectionPanel({
  sections,
  section,
  template,
  onMove,
}: {
  sections: EditorSectionInfo[]
  section: EditorSectionId
  template: OfferTemplate
  onMove: (section: EditorSectionId) => void
}) {
  const index = sections.findIndex((candidate) => candidate.id === section)
  const info = sections[index]
  const previous = sections[index - 1]
  const next = sections[index + 1]
  const Icon = info.icon
  return (
    <div className="@container space-y-5 px-5 py-6 sm:px-7">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/[0.08] text-primary">
          <Icon className="size-[18px]" aria-hidden />
        </span>
        <div>
          <div className="text-xs text-muted-foreground tabular-nums">
            Step {index + 1} of {sections.length}
          </div>
          <h3 className="text-base font-semibold tracking-tight">{info.title}</h3>
          <p className="mt-0.5 text-[13px] text-muted-foreground">{info.description}</p>
        </div>
      </div>
      <EditorSectionFields section={section} template={template} />
      <div className="flex justify-between gap-2 border-t pt-5">
        {previous ? (
          <Button type="button" variant="ghost" onClick={() => onMove(previous.id)}>
            <ArrowLeft aria-hidden /> {previous.title}
          </Button>
        ) : (
          <span />
        )}
        {next && (
          <Button type="button" variant="outline" onClick={() => onMove(next.id)}>
            {next.title} <ArrowRight aria-hidden />
          </Button>
        )}
      </div>
    </div>
  )
}

/**
 * The full-screen offer letter editor: the letter's sections down the side, one section's fields at a time, and
 * the letter updating as you type beside them (one or the other on a small screen). Save keeps the changes; the
 * letter as typed can be exported before saving.
 */
export function LetterEditorDialog({
  template,
  letter,
  templateName,
  onSave,
  onClose,
}: {
  template: OfferTemplate
  letter: OfferLetter
  templateName: string
  onSave: (letter: OfferLetter) => void
  onClose: () => void
}) {
  const form = useForm<OfferLetter>({ resolver: zodResolver(offerLetterFormSchema), defaultValues: letter })
  const [view, setView] = useState<EditorView>("edit")
  const [section, setSection] = useState<EditorSectionId>("letter")
  const sections = sectionsFor(template)

  const showFirstError = (errors: FieldErrors<OfferLetter>) => {
    const withError = sections.find((candidate) => hasErrors(candidate, errors))
    if (withError) setSection(withError.id)
    setView("edit")
  }
  const submit = form.handleSubmit((values) => {
    onSave(values)
    onClose()
  }, showFirstError)

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="top-0 left-0 flex h-dvh w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-none border-0 p-0 sm:max-w-none"
      >
        <FormProvider {...form}>
          <form noValidate onSubmit={(event) => void submit(event)} className="flex min-h-0 flex-1 flex-col">
            <header className="flex shrink-0 flex-wrap items-center gap-3 border-b bg-card px-4 py-3 sm:px-6">
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary/[0.08] text-primary">
                <PenLine className="size-4" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <DialogTitle className="truncate text-base font-semibold">Customise the offer letter</DialogTitle>
                <DialogDescription className="text-xs max-sm:hidden">
                  {templateName} · the letter updates as you type
                </DialogDescription>
              </div>
              <SegmentedControl
                aria-label="Show"
                options={VIEW_OPTIONS}
                value={view}
                onChange={setView}
                className="order-last flex w-full lg:hidden [&>*]:flex-1"
              />
              <div className="flex gap-2">
                <Button type="button" variant="ghost" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit" disabled={!form.formState.isDirty}>
                  Save changes
                </Button>
              </div>
            </header>

            <div className="grid min-h-0 flex-1 lg:grid-cols-[30rem_minmax(0,1fr)] xl:grid-cols-[15rem_32rem_minmax(0,1fr)]">
              <aside className="hidden overflow-y-auto border-r bg-card px-3 py-5 xl:block">
                <SectionNav sections={sections} value={section} onChange={setSection} layout="list" />
              </aside>
              <div
                className={cn(
                  "min-h-0 overflow-y-auto border-r bg-muted/25 [scrollbar-width:thin]",
                  view === "preview" && "max-lg:hidden",
                )}
              >
                <div className="sticky top-0 z-10 border-b bg-card/95 px-4 py-2.5 backdrop-blur xl:hidden">
                  <SectionNav sections={sections} value={section} onChange={setSection} layout="chips" />
                </div>
                <SectionPanel sections={sections} section={section} template={template} onMove={setSection} />
              </div>
              <div
                className={cn(
                  "min-h-0 overflow-y-auto bg-muted/60 p-3 sm:p-6 [scrollbar-width:thin]",
                  view === "edit" && "max-lg:hidden",
                )}
              >
                <LivePreview template={template} />
              </div>
            </div>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  )
}
