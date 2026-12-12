import { ExternalLink, MapPin } from "lucide-react"
import type { Collateral } from "@/features/api/types/loans/loans.types"
import { formatCoordinates, googleMapsUrl } from "../../../../utils/coordinates"

/** A property's address and, when it was pinned, its coordinates with a link to Google Maps. Nothing when neither. */
export function CollateralPlace({ item }: { item: Collateral }) {
  const point =
    item.latitude !== null && item.longitude !== null ? { latitude: item.latitude, longitude: item.longitude } : null
  if (!item.address && !point) return null
  return (
    <div className="flex gap-2 rounded-lg bg-muted/50 px-3 py-2.5 text-sm">
      <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
      <div className="min-w-0 space-y-0.5">
        {item.address && <p className="break-words">{item.address}</p>}
        {point ? (
          <a
            href={googleMapsUrl(point)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            <span className="tabular-nums">{formatCoordinates(point)}</span> · Open in Google Maps
            <ExternalLink className="size-3" aria-hidden />
          </a>
        ) : (
          <p className="text-xs text-muted-foreground">Not pinned on the map</p>
        )}
      </div>
    </div>
  )
}
