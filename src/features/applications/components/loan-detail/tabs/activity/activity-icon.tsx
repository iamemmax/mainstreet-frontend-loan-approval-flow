import {
  Ban,
  Calculator,
  CircleCheck,
  CircleDot,
  CircleX,
  FilePlus,
  LogIn,
  Pencil,
  Power,
  PowerOff,
  Send,
  ShieldCheck,
  Trash2,
  Undo2,
  UserRoundCog,
  Vote,
  type LucideIcon,
} from "lucide-react"
import { TONE_TILE } from "@/components/shared/tone"
import { activityTone } from "@/features/admin/components/activity/activity-tone"
import { cn } from "@/lib/utils"

/** The icon for each kind of action; a plain dot for one the app doesn't know yet. */
const ACTION_ICON: Record<string, LucideIcon> = {
  CREATE: FilePlus,
  UPDATE: Pencil,
  DELETE: Trash2,
  ACTIVATE: Power,
  DEACTIVATE: PowerOff,
  LOGIN: LogIn,
  CANCEL: Ban,
  ADVANCE: Send,
  RETURN: Undo2,
  VERIFY: ShieldCheck,
  ANALYSE: Calculator,
  RECOMMEND: Calculator,
  SEND: Send,
  ACCEPT: CircleCheck,
  REJECT: CircleX,
  VOTE: Vote,
  ASSIGN: UserRoundCog,
}

/** An entry's action as a small coloured tile: green for added, blue for changes and moves, red for removals. */
export function ActivityIcon({ action, className }: { action: string; className?: string }) {
  const Icon = ACTION_ICON[action] ?? CircleDot
  return (
    <span
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-full ring-4 ring-card",
        TONE_TILE[activityTone(action)],
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden />
    </span>
  )
}
