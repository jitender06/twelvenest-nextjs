import { z } from "zod"

export const categories = {
  all: "All actions",
  reports: "Reports",
  flags: "Flags",
  appeals: "Appeals",
  accounts: "Accounts",
  content: "Content",
}
export const actions: Record<string, string> = {
  report_warn: "Warning sent",
  report_hide: "Content hidden",
  report_dismiss: "Report dismissed",
  report_restrict: "Account suspended",
  report_limit_24h: "24-hour restriction",
  report_limit_7d: "7-day restriction",
  resolve: "Report resolved",
  appeal_approved: "Appeal approved",
  appeal_rejected: "Appeal rejected",
  flag_dismiss: "Flag dismissed",
  flag_warn: "Warning sent",
  flag_limit_24h: "24-hour restriction",
  flag_limit_7d: "7-day restriction",
  suspend: "Account suspended",
  reinstate: "Account restored",
  grant_moderator: "Moderator added",
  revoke_moderator: "Moderator removed",
  restrict_listing: "Listing hidden",
  release_listing: "Listing restored",
  hide: "Message hidden",
  restore: "Message restored",
}
const n = z.number()
const counts = z.record(z.string(), n)
export const analytics = z.object({
  sampled: z.string(),
  start: z.string(),
  end: z.string(),
  received: n,
  queue: z.object({
    open: n,
    cases: n,
    high: n,
    overdue: n,
    oldest: z.string().nullable(),
    flags: n,
    limits: n,
  }),
  appeals: z.object({ pending: n, overdue: n, submitted: n, approved: n, rejected: n }),
  reviews: z.object({
    total: n,
    decisions: n,
    median: n.nullable(),
    p90: n.nullable(),
    within_day: n,
  }),
  days: z.array(z.object({ day: z.string(), received: n, reviewed: n })),
  kinds: counts,
  reasons: counts,
  outcomes: counts,
  staff: z.array(
    z.object({
      name: z.string().nullable(),
      actions: n,
      reports: n,
      appeals: n,
      latest: z.string(),
    }),
  ),
  activity: z.array(
    z.object({
      action: z.string(),
      actor: z.string().nullable(),
      category: z.enum(["reports", "flags", "accounts", "content", "appeals"]),
      time: z.string(),
      size: n,
      target: z.string().uuid().nullable(),
    }),
  ),
})
export type Summary = z.infer<typeof analytics>

export function duration(seconds: number | null) {
  if (seconds === null) return "—"
  if (seconds < 60) return "<1 min"
  if (seconds < 3600) return Math.round(seconds / 60) + " min"
  if (seconds < 86400) return +(seconds / 3600).toFixed(1) + " hr"
  return +(seconds / 86400).toFixed(1) + " days"
}
