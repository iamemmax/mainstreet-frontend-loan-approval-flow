"use client"

import { useState } from "react"
import { PenTool, Upload } from "lucide-react"
import { Controller, useFormContext } from "react-hook-form"
import { SegmentedControl } from "@/components/shared/segmented-control"
import { SignaturePad } from "@/components/shared/signature-pad"
import { Label } from "@/components/ui/label"
import { signatureFromFile } from "@/lib/image/ink-image"
import type { OfferLetter } from "../../types/offer-letter"
import { ImageDrop, UploadedImage } from "./image-upload"
import { FieldCard, FieldRow, TextField } from "./letter-fields"

/** How the signature is given: drawn here, or an image of one uploaded. */
type SignMethod = "draw" | "upload"

const METHOD_OPTIONS: { value: SignMethod; label: React.ReactNode }[] = [
  {
    value: "draw",
    label: (
      <>
        <PenTool aria-hidden /> Draw
      </>
    ),
  },
  {
    value: "upload",
    label: (
      <>
        <Upload aria-hidden /> Upload
      </>
    ),
  },
]

/** Draw a signature or upload an image of one; once signed, it shows as it will print. */
function SignatureInput({ value, onChange }: { value: string; onChange: (signature: string) => void }) {
  const [method, setMethod] = useState<SignMethod>("draw")
  if (value) return <UploadedImage src={value} alt="Signature" clearLabel="Sign again" onClear={() => onChange("")} />
  return (
    <div className="space-y-3">
      <SegmentedControl
        aria-label="Sign by"
        options={METHOD_OPTIONS}
        value={method}
        onChange={setMethod}
        variant="track"
      />
      {method === "draw" ? (
        <SignaturePad onSign={onChange} />
      ) : (
        <ImageDrop
          label="Drop an image of the signature here, or click to choose"
          hint="PNG or JPG up to 5 MB. A signature on white paper works best; the paper is cleared away."
          read={signatureFromFile}
          onChange={onChange}
        />
      )}
    </div>
  )
}

/**
 * The bank's two authorised signatories, each with a name, a title and a signature drawn here or uploaded. One
 * left unsigned prints a blank line to sign by hand.
 */
export function SignaturesEditor() {
  const { control } = useFormContext<OfferLetter>()
  return (
    <>
      {[0, 1].map((index) => (
        <FieldCard key={index} title={`Signatory ${index + 1}`}>
          <FieldRow>
            <TextField name={`signatories.${index}.name`} label="Name" />
            <TextField name={`signatories.${index}.title`} label="Title" />
          </FieldRow>
          <div className="space-y-1.5">
            <Label className="text-[13px] font-medium text-foreground/90">Signature</Label>
            <Controller
              control={control}
              name={`signatories.${index}.signature`}
              render={({ field }) => (
                <SignatureInput value={field.value} onChange={(signature) => field.onChange(signature)} />
              )}
            />
          </div>
        </FieldCard>
      ))}
    </>
  )
}
