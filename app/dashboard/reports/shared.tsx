import { z } from "zod"
import { param, pageNumber, type Query } from "../users/shared"

export function decision(value: string | null) {
  switch (value) {
    case "limited_24h": return "Restricted for 24 hours"
    case "limited_7d": return "Restricted for 7 days"
    case "restricted": return "Account suspended"
    case "warned": return "Warning sent"
    default: return value || "Resolved"
  }
}

export const kinds: Record<string, string> = {
  user: "Developer",
  app: "App listing",
  chat: "Swap chat",
  party: "Party chat",
  feedback: "Feedback",
  reply: "Feedback reply",
  lounge: "Dev Hub post",
  comment: "Dev Hub comment",
  guide_comment: "Guide comment",
  guestbook: "Guestbook",
  message: "Other message",
}
export const reasons = {
  harassment: "Harassment",
  inappropriate: "Inappropriate",
  spam: "Spam",
  hate_speech: "Hate speech",
  scam: "Scam or misleading information",
  other: "Other",
}
export const priorities = { high: "High", medium: "Medium", normal: "Normal" }
export const row = z.object({
  id: z.string().uuid(),
  created_at: z.string(),
  reporter_name: z.string(),
  subject_name: z.string(),
  category: z.enum(["harassment", "inappropriate", "hate_speech", "scam", "spam", "other"]),
  kind: z.string(),
  priority: z.enum(["high", "medium", "normal"]),
  overdue: z.boolean(),
  app_title: z.string().nullable(),
  resolution: z.string().nullable(),
})
export function filtersFor(query: Query) {
  const valid = (value: Query[string], options: object) =>
    Object.hasOwn(options, param(value)) ? param(value) : ""
  const day = z.string().date().catch("")
  return {
    resolved: query.resolved === "true" ? "true" : "false",
    q: param(query.q).slice(0, 120),
    kind: valid(query.kind, kinds),
    reason: valid(query.reason, reasons),
    priority: valid(query.priority, priorities),
    from: day.parse(query.from),
    to: day.parse(query.to),
    overdue: query.resolved !== "true" && query.overdue === "yes" ? "yes" : "",
  }
}
export function queueParams(query: Query) {
  const params = new URLSearchParams({ ...filtersFor(query), page: String(pageNumber(query.page)) })
  return params.toString()
}
export function time(value: string) {
  return new Date(value).toISOString().slice(0, 16).replace("T", " ") + " UTC"
}
export function Priority({ level }: { level: keyof typeof priorities }) {
  const color = {
    high: "bg-red-500/10 text-red-700 dark:text-red-300",
    medium: "bg-amber-500/10 text-amber-800 dark:text-amber-300",
    normal: "bg-muted text-muted-foreground",
  }
  return (
    <span className={"rounded-full px-2.5 py-1 text-xs font-medium " + color[level]}>
      {priorities[level]}
    </span>
  )
}
