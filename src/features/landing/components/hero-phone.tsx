import { Bell, FileText, Home, Inbox, Plus, Send, UserRound } from "lucide-react"
import { cn } from "@/lib/utils"

const COUNTS = [
  { label: "Drafts", value: "4", tone: "from-primary/85 to-primary/65" },
  { label: "Returned to me", value: "1", tone: "from-primary/60 to-primary/45" },
]

const ACTIONS = [
  { icon: Plus, label: "New application" },
  { icon: Send, label: "Send offer" },
]

const RECENT = [
  { initials: "EP", name: "Emerald Pharma Ltd", status: "At committee", amount: "₦12.0M" },
  { initials: "NI", name: "Ngozi Ibe", status: "Offer accepted", amount: "₦18.5M" },
]

const TABS = [
  { icon: Home, label: "Home", active: true },
  { icon: Inbox, label: "Queue" },
  { icon: FileText, label: "Offers" },
  { icon: UserRound, label: "Me" },
]

/** A relationship officer's desk on a phone: queue counts, their pipeline, quick actions and recent files. Decorative. */
export function HeroPhone({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "w-[19.5rem] max-w-full rounded-[2.75rem] border-[10px] border-foreground/90 bg-card shadow-[0_50px_100px_-40px_rgb(40_10_40/0.55)]",
        className,
      )}
    >
      <div className="overflow-hidden rounded-[2.1rem] bg-card">
        <div className="flex items-center justify-between px-6 pt-3.5 text-[11px] font-semibold">
          <span>9:41</span>
          <span className="h-5 w-20 rounded-full bg-foreground/90" />
          <span>100%</span>
        </div>

        <div className="flex items-center gap-2.5 px-5 pt-5">
          <span className="flex size-8 items-center justify-center rounded-full bg-primary/15 text-[11px] font-semibold text-primary">
            AN
          </span>
          <span className="flex-1 text-sm font-medium">Hi, Adaeze</span>
          <Bell className="size-4 text-muted-foreground" />
        </div>

        <div className="space-y-2 px-5 pt-4">
          {COUNTS.map((count) => (
            <div
              key={count.label}
              className={cn(
                "flex items-center justify-between rounded-xl bg-gradient-to-r px-3.5 py-2 text-xs text-white",
                count.tone,
              )}
            >
              <span>{count.label}</span>
              <span className="text-sm font-semibold">{count.value}</span>
            </div>
          ))}
          <div className="rounded-2xl bg-gradient-to-br from-primary to-sidebar px-4 py-3.5 text-white">
            <div className="flex items-center justify-between text-xs text-white/70">
              My pipeline
              <span className="rounded-full bg-brand-accent px-2 py-0.5 text-[10px] font-semibold text-sidebar">
                Live
              </span>
            </div>
            <div className="tabular mt-1 text-2xl font-semibold">₦42,750,000</div>
            <div className="text-[11px] text-white/60">12 applications · 3 awaiting a decision</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 px-5 pt-3">
          {ACTIONS.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex items-center justify-center gap-1.5 rounded-full bg-primary/8 py-2 text-[11px] font-medium text-primary"
            >
              <Icon className="size-3.5" /> {label}
            </div>
          ))}
        </div>

        <div className="px-5 pt-4">
          <div className="text-[11px] font-semibold text-muted-foreground">Recent</div>
          <ul className="mt-1.5 divide-y">
            {RECENT.map((item) => (
              <li key={item.name} className="flex items-center gap-2.5 py-2">
                <span className="flex size-7 items-center justify-center rounded-full bg-muted text-[10px] font-semibold">
                  {item.initials}
                </span>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate text-xs font-medium">{item.name}</span>
                  <span className="block text-[10px] text-muted-foreground">{item.status}</span>
                </span>
                <span className="tabular text-xs font-semibold">{item.amount}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-2 grid grid-cols-4 border-t px-3 pt-2.5 pb-3">
          {TABS.map(({ icon: Icon, label, active }) => (
            <div
              key={label}
              className={cn(
                "flex flex-col items-center gap-1 text-[10px]",
                active ? "text-primary" : "text-muted-foreground",
              )}
            >
              <Icon className="size-4" />
              {label}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
