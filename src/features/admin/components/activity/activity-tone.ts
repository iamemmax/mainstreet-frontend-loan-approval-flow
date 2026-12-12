import type { Tone } from "@/components/shared/tone"
import type { ActivityAction } from "@/features/api/types/activity-logs/activity-logs.types"

/** The badge colour for each kind of action. */
export const ACTIVITY_TONE: Record<ActivityAction, Tone> = {
  CREATE: "success",
  UPDATE: "info",
  DELETE: "danger",
  ACTIVATE: "success",
  DEACTIVATE: "warning",
  LOGIN: "neutral",
  LOGIN_FAILED: "danger",
  SUSPEND: "warning",
  UNSUSPEND: "success",
  CANCEL: "danger",
  ADVANCE: "info",
  RETURN: "warning",
  VERIFY: "success",
  ANALYSE: "info",
  RECOMMEND: "info",
  SEND: "info",
  ACCEPT: "success",
  REJECT: "danger",
  VOTE: "accent",
  ASSIGN: "info",
}

/** The badge colour for an entry's action; neutral for one the app doesn't know yet. */
export function activityTone(action: string): Tone {
  return ACTIVITY_TONE[action as ActivityAction] ?? "neutral"
}
