import { z } from "zod"
export const types: Record<string, string> = {
  appeal_approved: "Appeal approved",
  appeal_rejected: "Appeal rejected",
  appeal_closed: "Appeal approved without reversal",
  announcement: "Announcement",
  report_dismissed: "Report dismissed",
  report_actioned: "Report action taken",
  moderation_removed: "Content removed",
  moderation_warn: "Community warning",
  moderation_limit_24h: "24-hour restriction",
  moderation_limit_7d: "7-day restriction",
  trade_pending: "Swap request",
  trade_accepted: "Swap accepted",
  trade_declined: "Swap declined",
  trade_cancelled: "Swap cancelled",
  trade_expired: "Request expired",
  trade_finished: "Swap completed",
  trade_dropped: "Swap ended early",
  chat: "Chat",
  feedback: "Feedback",
  reply: "Reply",
  daily_testing: "Daily testing",
  nudge: "Testing nudge",
  party_invite: "Party invitation",
  app_update: "App update",
  listing_hidden: "Listing hidden",
  listing_restored: "Listing restored",
}
export function label(kind: string) {
  return Object.hasOwn(types, kind) ? types[kind] : kind
}
export const statuses = {
  pending: "Pending",
  retry: "Retry window",
  exhausted: "Limit reached",
  unknown: "Unknown",
}
export const status = z.enum(["pending", "retry", "exhausted", "unknown"])
export const base = z.object({
  name: z.string().nullable(),
  created: z.string(),
  kind: z.string(),
  seen: z.boolean(),
})
export function QueueBadge({ value }: { value: z.infer<typeof status> }) {
  return (
    <span
      className={
        "inline-block rounded-full px-2 py-1 text-xs font-medium " +
        (value === "exhausted"
          ? "bg-red-100 text-red-800"
          : value === "retry"
            ? "bg-amber-100 text-amber-900"
            : value === "pending"
              ? "bg-blue-100 text-blue-900"
              : "bg-muted text-muted-foreground")
      }
    >
      {statuses[value]}
    </span>
  )
}
export function timestamp(t: string) {
  return new Date(t).toISOString().slice(0, 19).replace("T", " ") + " UTC"
}
