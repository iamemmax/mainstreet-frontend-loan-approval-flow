import { Bell, ChevronRight, FileText, Inbox, LayoutDashboard, Plus, Search, Settings } from "lucide-react"
import { BrandMark } from "@/components/shell/app-sidebar"
import { BRAND } from "@/lib/brand"
import { cn } from "@/lib/utils"
import { BrowserFrame } from "./browser-frame"
import { HeroFigures, HeroPipeline, HeroRecentTable } from "./hero-desktop-parts"
import { LaptopFrame } from "./laptop-frame"

const NAV = [
  {
    group: "Overview",
    items: [{ icon: LayoutDashboard, label: "Dashboard", active: true }],
  },
  {
    group: "Work",
    items: [
      { icon: Inbox, label: "My work", count: "5" },
      { icon: FileText, label: "Loan Applications" },
    ],
  },
  {
    group: "Account",
    items: [{ icon: Settings, label: "Settings" }],
  },
]

/** The app's dark sidebar: the bank's mark, the grouped links with the current page lit, and who's signed in. */
function HeroSidebar() {
  return (
    <aside className="hidden w-44 shrink-0 flex-col bg-sidebar px-2.5 py-3 text-white sm:flex">
      <div className="flex items-center gap-1.5 px-1">
        <BrandMark className="h-5" />
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-[10.5px] font-semibold">{BRAND.bank_short_name}</span>
          <span className="block truncate text-[8.5px] text-white/50">{BRAND.product_name}</span>
        </span>
      </div>
      <nav className="mt-4 flex-1 space-y-3">
        {NAV.map(({ group, items }) => (
          <div key={group}>
            <div className="px-1.5 text-[8.5px] font-semibold tracking-[0.08em] text-white/40 uppercase">{group}</div>
            <div className="mt-1 space-y-0.5">
              {items.map(({ icon: Icon, label, ...item }) => (
                <div
                  key={label}
                  className={cn(
                    "relative flex items-center gap-1.5 rounded-md px-1.5 py-1.5 text-[10px]",
                    "active" in item ? "bg-white/10 text-white" : "text-white/60",
                  )}
                >
                  {"active" in item && (
                    <span className="absolute top-1.5 bottom-1.5 -left-2.5 w-0.5 rounded-full bg-brand-accent" />
                  )}
                  <Icon className="size-3 shrink-0" />
                  <span className="flex-1 truncate">{label}</span>
                  {"count" in item && (
                    <span className="rounded-full bg-destructive px-1 text-[8.5px] text-white">{item.count}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="flex items-center gap-1.5 rounded-md bg-white/5 px-1.5 py-1.5">
        <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[8.5px] font-semibold">
          AN
        </span>
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-[9.5px] font-medium">Adaeze Nwosu</span>
          <span className="block truncate text-[8.5px] text-white/50">Relationship officer</span>
        </span>
      </div>
    </aside>
  )
}

/** The top bar: where you are, search, notifications and your initials. */
function HeroTopBar() {
  return (
    <div className="flex items-center gap-3 border-b bg-card px-4 py-2">
      <div className="hidden items-center gap-1 text-[10px] text-muted-foreground md:flex">
        Home <ChevronRight className="size-2.5" /> <span className="font-medium text-foreground">Dashboard</span>
      </div>
      <div className="flex h-6 flex-1 items-center gap-1.5 rounded-md bg-muted px-2 text-[10px] text-muted-foreground md:ml-auto md:max-w-48">
        <Search className="size-3" /> Search applications
      </div>
      <span className="relative">
        <Bell className="size-3.5 text-muted-foreground" />
        <span className="absolute -top-0.5 -right-0.5 size-1.5 rounded-full bg-destructive ring-2 ring-card" />
      </span>
      <span className="flex size-6 items-center justify-center rounded-full bg-primary text-[9.5px] font-semibold text-primary-foreground">
        AN
      </span>
    </div>
  )
}

/** A relationship officer's dashboard in a browser on a laptop: figures, recent applications and the pipeline. Decorative. */
export function HeroDesktop({ className }: { className?: string }) {
  return (
    <LaptopFrame className={cn("w-[50rem] max-w-full", className)}>
      <BrowserFrame address={`${BRAND.bank_short_name} · Dashboard`} bare>
        <div className="flex text-left sm:h-[23.5rem]">
          <HeroSidebar />
          <div className="flex min-w-0 flex-1 flex-col bg-background">
            <HeroTopBar />
            <div className="flex-1 space-y-2.5 overflow-hidden px-4 py-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-[15px] font-semibold">Good morning, Adaeze</div>
                  <div className="text-[10px] text-muted-foreground">3 applications are waiting on a decision</div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[10px] font-medium text-primary-foreground shadow-sm">
                  <Plus className="size-3" /> New application
                </span>
              </div>
              <HeroFigures />
              <div className="grid gap-3 md:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
                <HeroRecentTable />
                <div className="hidden md:block">
                  <HeroPipeline />
                </div>
              </div>
            </div>
          </div>
        </div>
      </BrowserFrame>
    </LaptopFrame>
  )
}
