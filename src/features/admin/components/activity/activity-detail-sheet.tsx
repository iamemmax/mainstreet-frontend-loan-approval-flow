"use client"

import { ToneBadge } from "@/components/shared/status-badge"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { ACTIVITY_SOURCE_LABELS } from "@/features/api/schemas/activity-logs/activity-logs.schema"
import type { ActivityLog } from "@/features/api/types/activity-logs/activity-logs.types"
import { formatDateTime } from "@/lib/format/date"
import { activityTone } from "./activity-tone"
import { ChangesList } from "./changes-list"

/** The request behind an entry, for tracing it in the server's logs. */
function requestFacts(log: ActivityLog) {
  return [
    { label: "Source", value: ACTIVITY_SOURCE_LABELS[log.source] },
    { label: "Request", value: log.method && log.path ? `${log.method} ${log.path}` : "" },
    { label: "IP address", value: log.ip_address ?? "" },
    { label: "Browser", value: log.user_agent },
    { label: "Request ID", value: log.request_id },
  ].filter((fact) => fact.value)
}

/** Everything about one activity entry: who, what, the changed fields and the request behind it. */
export function ActivityDetailSheet({ log, onClose }: { log: ActivityLog | null; onClose: () => void }) {
  return (
    <Sheet open={!!log} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full gap-0 sm:max-w-lg">
        {log && (
          <>
            <SheetHeader className="border-b">
              <div className="flex items-center gap-2">
                <ToneBadge tone={activityTone(log.action)}>{log.sub_category_label}</ToneBadge>
                <span className="text-xs text-muted-foreground">{log.category_label}</span>
              </div>
              <SheetTitle className="pt-1 text-base leading-snug text-pretty">{log.description}</SheetTitle>
              <SheetDescription>{formatDateTime(log.created_at)}</SheetDescription>
            </SheetHeader>
            <div className="flex-1 space-y-6 overflow-y-auto px-4 py-5">
              <Section title="Who">
                <div className="font-medium">{log.actor_name || "The system"}</div>
                {log.actor_email && <div className="text-sm text-muted-foreground">{log.actor_email}</div>}
              </Section>
              {log.target_label && (
                <Section title="Record">
                  <div className="font-medium">{log.target_label}</div>
                </Section>
              )}
              {Object.keys(log.changes).length > 0 && (
                <Section title="What changed">
                  <ChangesList changes={log.changes} />
                </Section>
              )}
              <Section title="Request">
                <dl className="space-y-2 text-sm">
                  {requestFacts(log).map((fact) => (
                    <div key={fact.label} className="grid grid-cols-[6.5rem_1fr] gap-3">
                      <dt className="text-muted-foreground">{fact.label}</dt>
                      <dd className="min-w-0 font-mono text-xs leading-5 break-all">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              </Section>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">{title}</h3>
      {children}
    </section>
  )
}
