"use client"

import { Controller, useFormContext, useWatch } from "react-hook-form"
import { SegmentedControl } from "@/components/shared/segmented-control"
import { Label } from "@/components/ui/label"
import { stampFromFile, watermarkFromFile } from "@/lib/image/ink-image"
import type { OfferLetter, WatermarkKind, WatermarkStrength } from "../../types/offer-letter"
import { ImageDrop, UploadedImage } from "./image-upload"
import { DigitsField, FieldCard, TextField } from "./letter-fields"

const KIND_OPTIONS: { value: WatermarkKind; label: string }[] = [
  { value: "none", label: "None" },
  { value: "bank", label: "Bank mark" },
  { value: "text", label: "Text" },
  { value: "image", label: "Image" },
]

const STRENGTH_OPTIONS: { value: WatermarkStrength; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "medium", label: "Medium" },
  { value: "strong", label: "Strong" },
]

/** A label above a control that isn't a text input. */
function ControlLabel({ children }: { children: React.ReactNode }) {
  return <Label className="text-[13px] font-medium text-foreground/90">{children}</Label>
}

/** The bank's stamp: uploaded once, then shown as it will print in the stamp box. */
function StampField() {
  const { control } = useFormContext<OfferLetter>()
  return (
    <Controller
      control={control}
      name="stamp"
      render={({ field }) =>
        field.value ? (
          <UploadedImage
            src={field.value}
            alt="Bank stamp"
            clearLabel="Remove"
            onClear={() => field.onChange("")}
            className="h-28"
          />
        ) : (
          <ImageDrop
            label="Drop an image of the stamp here, or click to choose"
            hint="Prints in the stamp box beside the acceptance. PNG or JPG up to 5 MB; a stamp on white paper works best."
            read={stampFromFile}
            onChange={field.onChange}
          />
        )
      }
    />
  )
}

/** The watermark's image, uploaded or shown with a way to remove it, and any error from the form. */
function WatermarkImageField() {
  const { control } = useFormContext<OfferLetter>()
  return (
    <Controller
      control={control}
      name="watermark.image"
      render={({ field, fieldState }) => (
        <div className="space-y-1.5">
          <ControlLabel>Image</ControlLabel>
          {field.value ? (
            <UploadedImage
              src={field.value}
              alt="Watermark"
              clearLabel="Remove"
              onClear={() => field.onChange("")}
              className="h-28"
            />
          ) : (
            <ImageDrop
              label="Drop the logo or image here, or click to choose"
              hint="PNG or JPG up to 5 MB. A white background is cleared away."
              read={watermarkFromFile}
              onChange={field.onChange}
            />
          )}
          {fieldState.error && <p className="text-xs text-destructive">{fieldState.error.message}</p>}
        </div>
      )}
    />
  )
}

/** What the watermark is (none, words or an image), and how strongly it shows. */
function WatermarkFields() {
  const { control } = useFormContext<OfferLetter>()
  const kind = useWatch({ control, name: "watermark.kind" })
  return (
    <>
      <div className="space-y-1.5">
        <ControlLabel>Show</ControlLabel>
        <Controller
          control={control}
          name="watermark.kind"
          render={({ field }) => (
            <SegmentedControl
              aria-label="Watermark"
              options={KIND_OPTIONS}
              value={field.value}
              onChange={field.onChange}
              className="flex h-10 [&>*]:flex-1"
            />
          )}
        />
      </div>
      {kind === "bank" && (
        <DigitsField name="watermark.years" label="Years" hint="The number on the anniversary mark, e.g. 17." />
      )}
      {kind === "text" && (
        <TextField name="watermark.text" label="Words" hint="Short works best, e.g. PROVISIONAL or CONFIDENTIAL." />
      )}
      {kind === "image" && <WatermarkImageField />}
      {kind !== "none" && (
        <div className="space-y-1.5">
          <ControlLabel>Strength</ControlLabel>
          <Controller
            control={control}
            name="watermark.strength"
            render={({ field }) => (
              <SegmentedControl
                aria-label="Watermark strength"
                options={STRENGTH_OPTIONS}
                value={field.value}
                onChange={field.onChange}
                className="flex h-10 [&>*]:flex-1"
              />
            )}
          />
        </div>
      )}
    </>
  )
}

/** The bank's stamp in the stamp box, and the watermark on the first page. */
export function MarksEditor() {
  return (
    <>
      <FieldCard title="Bank stamp">
        <StampField />
      </FieldCard>
      <FieldCard title="Watermark">
        <WatermarkFields />
      </FieldCard>
    </>
  )
}
