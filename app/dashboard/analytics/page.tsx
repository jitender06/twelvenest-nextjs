import Link from "next/link"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"
import { Metric, Unavailable } from "../metrics"
import { Pager, param, pageNumber, type Query } from "../users/shared"
import { kinds, reasons, time } from "../reports/shared"
import { analytics, actions, categories, duration, type Summary } from "./data"
import { Breakdown, Trend, muted, panel } from "./charts"

const reports = "/dashboard/reports"
const appeals = "/dashboard/appeals"
const link = "text-sm font-medium underline underline-offset-4"
const outcomes = {
  dismissed: "Dismissed",
  hidden: "Content hidden",
  restricted: "Account suspended",
  warned: "Warning",
  limited_24h: "24-hour restriction",
  limited_7d: "7-day restriction",
  other: "Other",
}
function destination(e: Summary["activity"][number]) {
  if (!e.target) return null
  if (e.category === "reports") return reports + "/" + e.target + "?resolved=true"
  if (e.category === "appeals")
    return (
      appeals +
      "?status=" +
      (e.action === "appeal_approved" ? "approved" : "rejected") +
      "&id=" +
      e.target
    )
  if (e.category === "accounts" || e.category === "flags")
    return "/dashboard/users/" + e.target + "?section=history"
  if (e.action.endsWith("_listing")) return "/dashboard/apps/" + e.target
  return null
}
export default async function ModerationAnalytics({
  searchParams,
}: {
  searchParams: Promise<Query>
}) {
  await requireAdmin()
  const query = await searchParams
  const range = param(query.days)
  const days = ["7", "30", "90"].includes(range) ? range : "30"
  const category = Object.hasOwn(categories, param(query.category)) ? param(query.category) : "all"
  const page = pageNumber(query.page)
  const supabase = await createClient()
  const { data, error } = await supabase.rpc("admin_moderation_analytics", {
    p_days: Number(days),
    p_category: category,
    p_page: page,
  })
  const parsed = analytics.safeParse(data)
  if (error || !parsed.success) return <Unavailable title="Moderation analytics" />
  const m = parsed.data
  const { queue: q, appeals: a, reviews: r } = m
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Moderation analytics</h1>
          <p className={muted}>Summary updated {time(m.sampled)} · Cached for 5 minutes</p>
        </div>
        <form method="get" className="flex flex-wrap items-center gap-2 text-sm">
          <input type="hidden" name="category" value={category} />
          <select
            name="days"
            defaultValue={days}
            aria-label="Analytics period"
            className="h-10 rounded-lg border bg-background px-3"
          >
            {[7, 30, 90].map((n) => (
              <option key={n} value={n}>
                Last {n} days
              </option>
            ))}
          </select>
          <button className="h-10 rounded-lg bg-primary px-4 text-primary-foreground">
            Update view
          </button>
        </form>
      </header>
      <section className="space-y-3">
        <h2 className="font-semibold">Current workload</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 2xl:grid-cols-6">
          <Metric label="Open reports" value={q.open} href={reports} />
          <Metric label="High priority" value={q.high} warn href={reports + "?priority=high"} />
          <Metric label="Open over 24h" value={q.overdue} warn href={reports + "?overdue=yes"} />
          <Metric label="Flagged users" value={q.flags} warn href="/dashboard/flags" />
          <Metric label="Pending appeals" value={a.pending} href={appeals} />
          <Metric label="Appeals over 24h" value={a.overdue} warn href={appeals} />
        </div>
        <p className={muted}>
          {q.cases} open cases · {q.limits} active posting restrictions
          {q.oldest ? " · Oldest open report from " + time(q.oldest) : ""}
        </p>
      </section>
      <section className="space-y-3">
        <h2 className="font-semibold">
          Review performance{" "}
          <span className="text-sm font-normal text-muted-foreground">
            {m.start} – {m.end} UTC
          </span>
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {[
            ["Received", m.received],
            ["Resolved", r.total],
            ["Review decisions", r.decisions],
            ["Median time", duration(r.median)],
            ["90th percentile", duration(r.p90)],
            ["Within 24h", r.total ? Math.round((100 * r.within_day) / r.total) + "%" : "—"],
          ].map(([label, value]) => (
            <div key={label} className={panel}>
              <p className={muted}>{label}</p>
              <p className="mt-2 text-xl font-semibold tabular-nums">{value}</p>
            </div>
          ))}
        </div>
        <p className={muted}>
          Time to resolution is measured per resolved report. A group reviewed together counts as
          one decision.
        </p>
      </section>
      <Trend days={m.days} />
      <div className="grid gap-4 lg:grid-cols-3">
        <Breakdown title="Reports by reason" labels={reasons} counts={m.reasons} />
        <Breakdown title="Reports by content" labels={kinds} counts={m.kinds} />
        <Breakdown title="Review decisions" labels={outcomes} counts={m.outcomes} />
      </div>
      <section className={panel}>
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Appeals in this period</h2>
          <Link className={link} href={appeals} prefetch={false}>
            Review appeals
          </Link>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-8 gap-y-2 text-sm">
          <span>
            Submitted <strong>{a.submitted}</strong>
          </span>
          <span>
            Approved <strong>{a.approved}</strong>
          </span>
          <span>
            Rejected <strong>{a.rejected}</strong>
          </span>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Decisions include appeals submitted before this period.
        </p>
      </section>
      <section className={panel}>
        <h2 className="font-semibold">Staff activity</h2>
        <p className={muted}>
          Total actions include flag reviews, account changes and content controls.
        </p>
        {!m.staff.length ? (
          <p className="mt-4 text-sm">No moderation actions recorded.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full whitespace-nowrap text-right text-sm tabular-nums">
              <thead>
                <tr>
                  {[
                    "Reviewer",
                    "Report decisions",
                    "Appeal decisions",
                    "Total actions",
                    "Latest action",
                  ].map((h) => (
                    <th key={h} className="px-3 py-2 font-medium first:pl-0 first:text-left">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {m.staff.map((s, i) => (
                  <tr className="border-t" key={i}>
                    <td className="py-3 text-left">{s.name ?? "Former staff"}</td>
                    <td className="px-3">{s.reports}</td>
                    <td className="px-3">{s.appeals}</td>
                    <td className="px-3">{s.actions}</td>
                    <td className="px-3">{time(s.latest)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <section id="activity" className={panel + " space-y-4"}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">Action log</h2>
            <p className={muted}>Latest entries at page load · Last {days} days</p>
          </div>
          <form action="#activity" method="get" className="flex gap-2 text-sm">
            <input type="hidden" name="days" value={days} />
            <select
              className="h-10 rounded-lg border bg-background px-3"
              aria-label="Action category"
              name="category"
              defaultValue={category}
            >
              {Object.entries(categories).map(([k, label]) => (
                <option value={k} key={k}>
                  {label}
                </option>
              ))}
            </select>
            <button className="h-10 rounded-lg border px-3 hover:bg-muted">Filter</button>
          </form>
        </div>
        {!m.activity.length ? (
          <p className={muted}>No matching actions on this page.</p>
        ) : (
          <ul className="divide-y">
            {m.activity.slice(0, 20).map((e, i) => {
              const href = destination(e)
              return (
                <li
                  key={i}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium">
                      {actions[e.action] ?? e.action}
                      {e.size > 1 ? " · " + e.size + " reports" : ""}
                    </p>
                    <p className="text-muted-foreground">
                      {e.actor ?? "Former staff"} · {categories[e.category]} · {time(e.time)}
                    </p>
                  </div>
                  {href && (
                    <Link className={link} prefetch={false} href={href}>
                      View details
                    </Link>
                  )}
                </li>
              )
            })}
          </ul>
        )}
        <Pager page={page} more={m.activity.length > 20} filters={{ days, category }} />
      </section>
    </>
  )
}
