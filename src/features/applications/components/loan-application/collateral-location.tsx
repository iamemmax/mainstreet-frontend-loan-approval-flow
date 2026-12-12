"use client"

import { ExternalLink, LocateFixed, Loader2, MapPin } from "lucide-react"
import { useState } from "react"
import { useFormContext, useWatch } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { formatCoordinates, googleMapsUrl, parseCoordinates } from "../../utils/coordinates"
import { TextField } from "./form-fields"
import type { LoanApplicationFormValues } from "./schema"

/** Why the browser couldn't give a position, in plain words. */
function locationError(error: GeolocationPositionError): string {
  if (error.code === error.PERMISSION_DENIED) return "Location is blocked for this site. Allow it, or paste a link."
  return "Couldn't get your location. Paste a Google Maps link instead."
}

/**
 * Fills the location from the device's position: for an officer standing at the property. Hidden where the browser
 * has no location service.
 */
function UseMyLocation({
  onFound,
  onFailed,
}: {
  onFound: (text: string) => void
  onFailed: (message: string) => void
}) {
  const [isLocating, setIsLocating] = useState(false)
  if (typeof navigator === "undefined" || !("geolocation" in navigator)) return null

  const locate = () => {
    setIsLocating(true)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setIsLocating(false)
        onFound(formatCoordinates({ latitude: coords.latitude, longitude: coords.longitude }))
      },
      (error) => {
        setIsLocating(false)
        onFailed(locationError(error))
      },
      { enableHighAccuracy: true, timeout: 15_000 },
    )
  }

  return (
    <Button type="button" variant="outline" onClick={locate} disabled={isLocating} className="shrink-0">
      {isLocating ? <Loader2 className="animate-spin" aria-hidden /> : <LocateFixed aria-hidden />}
      Use my location
    </Button>
  )
}

/**
 * A real-estate collateral's address and its place on the map. The location takes a Google Maps link or the
 * "lat, lng" Google Maps copies when you right-click a spot, or the device's own position; once it reads as a point,
 * a link opens it on Google Maps to check.
 */
export function CollateralLocation({ index }: { index: number }) {
  const { control, setValue, setError } = useFormContext<LoanApplicationFormValues>()
  const path = `collaterals.${index}.location` as const
  const location = useWatch({ control, name: path })
  const point = parseCoordinates(location ?? "")

  return (
    <div className="grid gap-x-5 gap-y-5 rounded-xl border border-dashed border-border bg-muted/30 p-4 sm:col-span-2 sm:grid-cols-2">
      <div className="flex items-center gap-2 text-sm font-medium sm:col-span-2">
        <MapPin className="size-4 text-primary" aria-hidden /> Property location
      </div>
      <TextField
        name={`collaterals.${index}.address`}
        label="Address"
        placeholder="e.g. 12 Admiralty Way, Lekki Phase 1, Lagos"
        span
      />
      <FormField
        control={control}
        name={path}
        render={({ field }) => (
          <FormItem className="sm:col-span-2">
            <FormLabel>Map coordinates (optional)</FormLabel>
            <div className="flex flex-col gap-2 sm:flex-row">
              <FormControl>
                <Input {...field} autoComplete="off" placeholder="Paste a Google Maps link, or 6.5244, 3.3792" />
              </FormControl>
              <UseMyLocation
                onFound={(text) => setValue(path, text, { shouldDirty: true, shouldValidate: true })}
                onFailed={(message) => setError(path, { message })}
              />
            </div>
            {point ? (
              <FormDescription className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="tabular-nums">{formatCoordinates(point)}</span>
                <a
                  href={googleMapsUrl(point)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                >
                  Check on Google Maps <ExternalLink className="size-3" aria-hidden />
                </a>
              </FormDescription>
            ) : (
              <FormDescription>
                In Google Maps, right-click the property and click the coordinates to copy them.
              </FormDescription>
            )}
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  )
}
