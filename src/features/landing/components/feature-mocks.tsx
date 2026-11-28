import { FileText, Landmark, Timer } from "lucide-react"
import { cn } from "@/lib/utils"

const STATEMENTS = [
  { file: "gtbank-2025.pdf", bank: "GTBank", inflow: "₦3.9M" },
  { file: "zenith-statement.pdf", bank: "Zenith Bank", inflow: "₦4.0M" },
  { file: "scan-0042.pdf", bank: "Moniepoint MFB", inflow: "₦3.2M" },
]

/** Statements dropped in and read: the bank behind each one and the money coming in. Decorative. */
export function StatementsMock() {
  return (
    <div aria-hidden className="rounded-[20px] p-6 surface">
      <div className="text-sm font-semibold">Statements of account</div>
      <div className="text-xs text-muted-foreground">Read as they&apos;re uploaded · up to 6 banks</div>
      <ul className="mt-5 space-y-2">
        {STATEMENTS.map((statement, i) => (
          <li
            key={statement.file}
            style={{ transitionDelay: `${250 + i * 180}ms` }}
            className="flex translate-y-2 items-center gap-3 rounded-xl border px-3.5 py-3 opacity-0 transition-[opacity,translate] duration-700 group-data-[shown=true]:translate-y-0 group-data-[shown=true]:opacity-100 motion-reduce:translate-y-0 motion-reduce:opacity-100"
          >
            <FileText className="size-4 text-muted-foreground" />
            <span className="min-w-0 flex-1 truncate text-sm">{statement.file}</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
              <Landmark className="size-3 text-muted-foreground" /> {statement.bank}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border">
        <div className="bg-card p-4">
          <div className="text-xs text-muted-foreground">Monthly revenue</div>
          <div className="tabular mt-1 text-xl font-semibold">₦11.1M</div>
        </div>
        <div className="bg-card p-4">
          <div className="text-xs text-muted-foreground">Share of income</div>
          <div className="tabular mt-1 text-xl font-semibold text-success">22%</div>
        </div>
      </div>
    </div>
  )
}

const DESKS = [
  { initials: "OO", name: "Osasere Okoro", stage: "Credit Manager", time: "Due in 4h", tone: "text-muted-foreground" },
  { initials: "EP", name: "Emerald Pharma Ltd", stage: "Head of Credit", time: "Due in 50m", tone: "text-warning" },
  {
    initials: "NI",
    name: "Ngozi Ibe",
    stage: "Committee · 1 of 2 votes",
    time: "Due tomorrow",
    tone: "text-muted-foreground",
  },
]

/** Decisions waiting at each authority, each with its own clock. Decorative. */
export function RoutingMock() {
  return (
    <div aria-hidden className="rounded-[20px] p-6 surface">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold">Decisions waiting</div>
          <div className="text-xs text-muted-foreground">Routed by amount band</div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-warning/12 px-2.5 py-1 text-xs font-medium text-warning">
          <Timer className="size-3.5" /> 1 due within the hour
        </span>
      </div>
      <ul className="mt-5 divide-y">
        {DESKS.map((desk) => (
          <li key={desk.name} className="flex items-center gap-3 py-3">
            <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
              {desk.initials}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">{desk.name}</div>
              <div className="truncate text-xs text-muted-foreground">{desk.stage}</div>
            </div>
            <span className={cn("text-xs font-medium", desk.tone)}>{desk.time}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 grid grid-cols-4 gap-1.5 text-center text-[10px] text-muted-foreground">
        {["Up to ₦500K", "₦500K–₦3M", "₦3M–₦10M", "Above ₦10M"].map((band, i) => (
          <div key={band} className="space-y-1.5">
            <div className={cn("h-1.5 rounded-full", i === 3 ? "bg-primary" : "bg-primary/25")} />
            {band}
          </div>
        ))}
      </div>
    </div>
  )
}
