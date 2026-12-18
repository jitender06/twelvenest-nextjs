import Link from "next/link"
import { z } from "zod"
import { decision, kinds, reasons, time } from "../../reports/shared"

export const summary = z.object({
  received: z.number(),
  submitted: z.number(),
  actioned: z.number(),
  pending: z.number(),
  warnings: z.number(),
  limits: z.number(),
  suspensions: z.number(),
  limited_until: z.string().nullable(),
})

export const report = z.object({
  id: z.string().uuid(),
  created_at: z.string(),
  reviewed_at: z.string().nullable(),
  resolved: z.boolean(),
  resolution: z.string().nullable(),
  kind: z.string(),
  category: z.enum(["spam", "harassment", "hate_speech", "inappropriate", "scam", "other"]),
  counterpart: z.string().nullable(),
})

export const audit = z.object({
  id: z.number(),
  time: z.string(),
  actor: z.string().nullable(),
  action: z.string(),
  reason: z.string().nullable(),
  report_id: z.string().uuid().nullable(),
  expires_at: z.string().nullable(),
})

const actions: Record<string, string> = {
  suspend: "Account suspended",
  reinstate: "Account restored",
  report_restrict: "Account suspended after review",
  flag_warn: "Warning after flag review",
  flag_limit_24h: "Posting restricted for 24 hours after flag review",
  flag_limit_7d: "Posting restricted for 7 days after flag review",
  flag_dismiss: "Flag dismissed",
  report_warn: "Warning sent",
  report_limit_24h: "Posting restricted for 24 hours",
  report_limit_7d: "Posting restricted for 7 days",
  report_hide: "Content or listing hidden",
  report_dismiss: "Report dismissed",
  resolve: "Report resolved",
}

export function HistorySummary({ stats, section }: { stats: z.infer<typeof summary>; section: string }) {
  const views = {
    history: "Admin actions",
    received: "Received (" + stats.received + ")",
    submitted: "Submitted (" + stats.submitted + ")",
    actioned: "Action taken (" + stats.actioned + ")",
  }
  return (
    <section className="space-y-4 rounded-xl border bg-card p-4 text-sm">
      {stats.limited_until && (
        <p className="rounded-lg bg-amber-500/10 p-3 font-medium">
          Posting and messaging paused until {time(stats.limited_until)}
        </p>
      )}
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {Object.entries({
          "Open reports against user": stats.pending,
          Warnings: stats.warnings,
          "Timed restrictions": stats.limits,
          Suspensions: stats.suspensions,
        }).map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <nav aria-label="Moderation history" className="flex flex-wrap gap-2">
        {Object.entries(views).map(([key, label]) => (
          <Link key={key} prefetch={false} href={"?section=" + key}
            aria-current={section === key ? "page" : undefined}
            className={section === key ? "rounded-lg bg-primary px-3 py-2 text-primary-foreground" : "rounded-lg border px-3 py-2 hover:bg-muted"}>
            {label}
          </Link>
        ))}
      </nav>
      <p className="text-xs text-muted-foreground">
        Action taken counts reports against this user that led to a moderation decision, excluding dismissals.
        Multiple reports can concern the same incident.
      </p>
    </section>
  )
}

function ReportLink({ id }: { id: string }) {
  return <Link className="text-primary underline underline-offset-4" prefetch={false}
    href={"/dashboard/reports/" + id}>View report</Link>
}

export function HistoryRow({ row, submitted }: {
  row: z.infer<typeof report> | z.infer<typeof audit>
  submitted: boolean
}) {
  if ("action" in row) {
    return (
      <article className="space-y-2 p-4">
        <h2 className="font-semibold">{actions[row.action] ?? row.action.replaceAll("_", " ")}</h2>
        <p className="text-xs text-muted-foreground">{row.actor || "Former administrator"} · {time(row.time)}</p>
        {row.expires_at && <p>Restriction end · {time(row.expires_at)}</p>}
        <p className="whitespace-pre-wrap">{row.reason}</p>
        {row.report_id && <ReportLink id={row.report_id} />}
      </article>
    )
  }
  return (
    <article className="space-y-2 p-4">
      <div className="flex flex-wrap justify-between gap-2">
        <h2 className="font-semibold">{reasons[row.category]} · {kinds[row.kind] ?? row.kind}</h2>
        <span className="rounded-md bg-muted px-2 py-1 text-xs capitalize">
          {row.resolved ? decision(row.resolution) : "Open"}
        </span>
      </div>
      <p>{submitted ? "Reported user" : "Reported by"} · {row.counterpart || "Unavailable"}</p>
      <p className="text-xs text-muted-foreground">
        Filed {time(row.created_at)}{row.reviewed_at && " · Reviewed " + time(row.reviewed_at)}
      </p>
      <ReportLink id={row.id} />
    </article>
  )
}
