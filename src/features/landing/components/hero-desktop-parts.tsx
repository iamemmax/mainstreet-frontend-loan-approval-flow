import { TrendingUp } from "lucide-react"
import { cn } from "@/lib/utils"

const FIGURES = [
  { label: "In my queue", value: "12", trend: "+3 this week" },
  { label: "Awaiting decision", value: "3", trend: "2 due today" },
  { label: "Approved", value: "₦86.4M", trend: "+18% this month" },
]

/** Points for the little trend line on the pipeline card, left to right, 0 at the bottom and 24 at the top. */
const TREND = [6, 9, 8, 13, 11, 16, 15, 21]

const RECENT = [
  { initials: "EP", name: "Emerald Pharma Ltd", product: "SME Working Capital", stage: "Approval", amount: "₦12.0M" },
  { initials: "NI", name: "Ngozi Ibe", product: "Salary Advance", stage: "Credit admin", amount: "₦18.5M" },
  { initials: "KA", name: "Kemi Adebayo", product: "Health Loan", stage: "Verification", amount: "₦1.5M" },
  { initials: "FA", name: "Femi Adeleke", product: "Salary Advance", stage: "Assessment", amount: "₦5.0M" },
]

/** Each stage's badge colours, as the app shows them. */
const STAGE_TONE: Record<string, string> = {
  Verification: "bg-info/12 text-info",
  Assessment: "bg-primary/10 text-primary",
  Approval: "bg-warning/15 text-warning",
  "Credit admin": "bg-success/12 text-success",
}

const PIPELINE = [
  { stage: "Application", count: 5 },
  { stage: "Verification", count: 4 },
  { stage: "Assessment", count: 3 },
  { stage: "Approval", count: 2 },
  { stage: "Credit admin", count: 1 },
]

/** The SVG path for the trend line, in a 64 × 24 box. */
function trendPath() {
  const step = 64 / (TREND.length - 1)
  return TREND.map((point, index) => `${index === 0 ? "M" : "L"}${index * step},${24 - point}`).join(" ")
}

/** The officer's figures: three plain cards and the pipeline total with its trend line. */
export function HeroFigures() {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {FIGURES.map((figure) => (
        <div key={figure.label} className="rounded-lg bg-card px-2.5 py-2 ring-1 ring-border">
          <div className="truncate text-[9.5px] text-muted-foreground">{figure.label}</div>
          <div className="tabular mt-0.5 text-[14.5px] font-semibold">{figure.value}</div>
          <div className="mt-0.5 flex items-center gap-0.5 truncate text-[9px] font-medium whitespace-nowrap text-success">
            <TrendingUp className="size-2.5" /> {figure.trend}
          </div>
        </div>
      ))}
      <div className="relative overflow-hidden rounded-lg bg-gradient-to-br from-primary to-sidebar px-2.5 py-2 text-white">
        <div className="text-[9.5px] text-white/70">My pipeline</div>
        <div className="tabular mt-0.5 text-[14.5px] font-semibold">₦42.75M</div>
        <svg viewBox="0 0 64 24" className="absolute right-2 bottom-1.5 h-5 w-14" fill="none">
          <path d={trendPath()} stroke="var(--brand-accent)" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  )
}

/** The latest applications as the list shows them: who, which product, the stage and the amount. */
export function HeroRecentTable() {
  return (
    <div className="min-w-0 rounded-lg bg-card ring-1 ring-border">
      <div className="flex items-center justify-between border-b px-3 py-1.5">
        <span className="text-[10.5px] font-semibold">Recent applications</span>
        <span className="text-[9.5px] font-medium text-primary">View all</span>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-x-3 px-3 pt-1.5 text-[9px] tracking-wide text-muted-foreground uppercase">
        <span>Applicant</span>
        <span>Stage</span>
        <span className="w-11 text-right">Amount</span>
      </div>
      <ul className="divide-y">
        {RECENT.map((item) => (
          <li key={item.name} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-3 px-3 py-1.5">
            <span className="flex min-w-0 items-center gap-2">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[8.5px] font-semibold text-primary">
                {item.initials}
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-[10.5px] font-medium">{item.name}</span>
                <span className="block truncate text-[9px] text-muted-foreground">{item.product}</span>
              </span>
            </span>
            <span className={cn("rounded-full px-1.5 py-0.5 text-[9px] font-medium", STAGE_TONE[item.stage])}>
              {item.stage}
            </span>
            <span className="tabular w-11 text-right text-[10.5px] font-semibold">{item.amount}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** How many of the officer's applications sit at each stage, as horizontal bars. */
export function HeroPipeline() {
  const most = Math.max(...PIPELINE.map((row) => row.count))
  return (
    <div className="rounded-lg bg-card p-3 ring-1 ring-border">
      <div className="text-[10.5px] font-semibold">Pipeline by stage</div>
      <ul className="mt-2.5 space-y-2">
        {PIPELINE.map((row, index) => (
          <li key={row.stage} className="space-y-1">
            <div className="flex justify-between text-[9.5px]">
              <span className="text-muted-foreground">{row.stage}</span>
              <span className="tabular font-semibold">{row.count}</span>
            </div>
            <div className="h-1.5 rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${(row.count / most) * 100}%`, opacity: 1 - index * 0.14 }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
