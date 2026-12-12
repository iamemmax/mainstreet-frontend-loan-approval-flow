"use client"

import Image from "next/image"
import { FileText, ImageOff, Images } from "lucide-react"
import { MoneyText } from "@/components/shared/money-text"
import { ToneBadge } from "@/components/shared/status-badge"
import type { Collateral as CollateralRecord, Guarantor } from "@/features/api/types/loans/loans.types"
import { formatPercent, nairaToKobo } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import { Section } from "../../../detail/ui"
import { saleValue } from "../../../../utils/collateral-cover"
import { ownerName } from "../../format"
import { CollateralPlace } from "./collateral-place"

/** What an item would fetch in a forced sale, in kobo: the same rule the application form checks cover with. */
function saleValueKobo(item: CollateralRecord): number {
  return nairaToKobo(saleValue(item))
}

/** Every pledged asset as its own card with its values, then how well they cover the loan together. */
export function Collateral({
  collaterals,
  guarantors,
  amount,
}: {
  collaterals: CollateralRecord[]
  guarantors: Guarantor[]
  /** The loan amount, naira as a decimal string. */
  amount: string
}) {
  if (collaterals.length === 0) {
    return (
      <Section title="Collateral" description="No collateral pledged">
        <p className="text-sm text-muted-foreground">No assets were pledged against this loan.</p>
      </Section>
    )
  }
  let totalSaleValue = 0
  for (const item of collaterals) totalSaleValue += saleValueKobo(item)
  const loanKobo = nairaToKobo(Number(amount))
  const cover = totalSaleValue / Math.max(loanKobo, 1)
  const covered = cover >= 1

  return (
    <Section
      title="Collateral"
      description={`${collaterals.length === 1 ? "1 item" : `${collaterals.length} items`} · forced-sale value covers ${formatPercent(cover, 0)} of the loan`}
      action={
        <ToneBadge tone={covered ? "success" : "warning"}>{covered ? "Fully covered" : "Partly covered"}</ToneBadge>
      }
    >
      <div className="space-y-4">
        <ul className="grid gap-4 @2xl:grid-cols-2">
          {collaterals.map((item, index) => (
            <CollateralCard key={item.id} item={item} number={index + 1} owner={ownerName(item, guarantors)} />
          ))}
        </ul>
        <div className="space-y-2 rounded-xl border border-border/80 p-4">
          <div className="flex justify-between text-[13px]">
            <span className="text-muted-foreground">Cover against the loan</span>
            <span className="tabular font-semibold">{formatPercent(cover, 0)}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className={cn("h-full rounded-full", covered ? "bg-success" : "bg-warning")}
              style={{ width: `${Math.min(cover, 1) * 100}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>
              Forced-sale value <MoneyText value={totalSaleValue} className="font-medium text-foreground" />
            </span>
            <span>
              Loan <MoneyText value={loanKobo} className="font-medium text-foreground" />
            </span>
          </div>
        </div>
      </div>
    </Section>
  )
}

/** One pledged asset: its files, what it is, whose it is, and its values. */
function CollateralCard({ item, number, owner }: { item: CollateralRecord; number: number; owner: string }) {
  const figures: [string, string | null][] = [
    ["Estimated value", item.estimated_value],
    ["Forced-sale value", item.minimum_estimated_value],
  ]
  const fileCount = item.documents.length
  // The first photo with a link to show; Cloudinary files are private, so only the API's signed link opens one.
  const photo = item.documents.find((file) => file.url && file.content_type.startsWith("image/"))
  return (
    <li className="overflow-hidden rounded-xl border border-border/80">
      {photo?.url ? (
        <div className="relative aspect-[16/10] w-full bg-muted">
          {/* Unoptimised: a private, signed Cloudinary link, so the server mustn't fetch and cache it. */}
          <Image
            src={photo.url}
            alt={`${item.name}: ${photo.file_name}`}
            fill
            sizes="(min-width: 1024px) 24rem, 100vw"
            unoptimized
            className="object-cover"
          />
        </div>
      ) : (
        <div className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-1.5 bg-muted text-muted-foreground">
          {fileCount > 0 ? <Images className="size-5" aria-hidden /> : <ImageOff className="size-5" aria-hidden />}
          <span className="text-xs">
            {fileCount === 0 && "No photos or documents"}
            {fileCount === 1 && "1 file"}
            {fileCount > 1 && `${fileCount} files`}
          </span>
        </div>
      )}
      <div className="space-y-3 p-4">
        <div>
          <div className="text-xs text-muted-foreground">Item {number}</div>
          <div className="font-semibold">
            {item.name} <span className="font-normal text-muted-foreground">· {item.collateral_type_label}</span>
          </div>
          {item.description && <p className="text-sm text-muted-foreground">{item.description}</p>}
          <p className="mt-1 text-sm">
            <span className="text-muted-foreground">Owner:</span> {owner}
          </p>
        </div>
        <CollateralPlace item={item} />
        {fileCount > 0 && (
          <ul className="space-y-1.5 border-t pt-3">
            {item.documents.map((file) => (
              <li key={file.key} className="flex items-center gap-2 text-sm">
                <FileText className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                {file.url ? (
                  <a
                    href={file.url}
                    target="_blank"
                    rel="noreferrer"
                    className="min-w-0 flex-1 truncate font-medium text-primary hover:underline"
                  >
                    {file.file_name}
                  </a>
                ) : (
                  <span className="min-w-0 flex-1 truncate">{file.file_name}</span>
                )}
              </li>
            ))}
          </ul>
        )}
        <dl className="grid grid-cols-2 gap-3 border-t pt-3">
          {figures.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="tabular text-sm font-semibold">
                {value === null ? "Not given" : <MoneyText value={nairaToKobo(Number(value))} />}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </li>
  )
}
