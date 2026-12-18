import { decision } from "./shared"
import Link from "next/link"
import { z } from "zod"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"
import { Metric, Unavailable } from "../metrics"
import { Pager, pageNumber, param, type Query } from "../users/shared"
import { filtersFor, queueParams, time, Priority, priorities, kinds, reasons, row } from "./shared"

const result = z.object({
  stats: z.object({
    open: z.number(),
    high: z.number(),
    overdue: z.number(),
    today: z.number(),
    suspended: z.number(),
    restricted: z.number(),
  }),
  items: z.array(row.extend({ case_size: z.number().default(1) })),
})
const field = "h-10 w-full min-w-0 rounded-lg border bg-background px-3 text-sm font-normal"
const notices: Record<string, string> = {
  changed: "This case changed. No action was repeated. Reopen the report to review the current status.",
  grouped: "Group resolved. Each reporter received one inbox update.",
  reviewed: "Decision saved and reporter inbox updated.",
  invalid: "Add a valid review note and choose an action.",
  failed: "Unable to update this report. It may already be resolved or unavailable.",
}
export default async function ReportsPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requireAdmin()
  const query = await searchParams
  const page = pageNumber(query.page)
  const f = filtersFor(query)
  const resolved = f.resolved === "true"
  const notice = param(query.notice)
  const invalid = f.from && f.to && f.from > f.to
  const db = await createClient()
  const { data, error } = await db.rpc("admin_report_queue", {
    p_resolved: resolved,
    p_search: f.q,
    p_kind: f.kind,
    p_reason: f.reason,
    p_priority: f.priority,
    p_from: invalid ? null : f.from || null,
    p_to: invalid ? null : f.to || null,
    p_overdue: f.overdue === "yes",
    p_page: page,
  })
  const parsed = result.safeParse(data)
  if (error || !parsed.success) return <Unavailable title="Moderation" />
  const { stats, items } = parsed.data
  const base = "/dashboard/reports"
  return (
    <>
      <header>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">Moderation</h1>
          <Link prefetch={false} href="/dashboard/analytics" className="text-sm underline">Analytics</Link>
          <Link prefetch={false} href="/dashboard/flags" className="text-sm underline">Flagged users</Link>
          <Link prefetch={false} href="/dashboard/appeals" className="text-sm underline">Review appeals</Link>
        </div>
        <p className="text-sm text-muted-foreground">Community reports · All dates in UTC</p>
      </header>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Metric label="Open reports" value={stats.open} href={base} />
        <Metric
          label="High priority · open"
          value={stats.high}
          href={base + "?priority=high"}
          warn={stats.high > 0}
        />
        <Metric
          label="Open over 24h"
          value={stats.overdue}
          href={base + "?overdue=yes"}
          warn={stats.overdue > 0}
        />
        <Metric label="Resolved today" value={stats.today} />
        <Metric label="Suspended users" value={stats.suspended} />
        <Metric label="Restricted apps" value={stats.restricted} />
      </div>
      <nav aria-label="Report status" className="flex gap-6 border-b text-sm font-medium">
        {["Open", "Resolved"].map((label, i) => (
          <Link
            key={label}
            prefetch={false}
            aria-current={resolved === Boolean(i) ? "page" : undefined}
            className="border-b-2 border-transparent pb-3 text-muted-foreground aria-[current=page]:border-primary aria-[current=page]:text-foreground"
            href={
              base + "?" + new URLSearchParams({ ...f, resolved: String(Boolean(i)), overdue: "" })
            }
          >
            {label}
          </Link>
        ))}
      </nav>
      {Object.hasOwn(notices, notice) && (
        <p role="status" className="rounded-lg border p-3 text-sm">
          {notices[notice]}
        </p>
      )}
      <form
        key={JSON.stringify(f)}
        className="grid grid-cols-2 items-end gap-3 rounded-xl border bg-card p-4 text-xs font-medium md:grid-cols-4"
      >
        <input type="hidden" name="resolved" value={f.resolved} />
        <label className="col-span-2 grid gap-2">
          Search reports
          <input
            type="search"
            className={field}
            name="q"
            maxLength={120}
            defaultValue={f.q}
            placeholder="Developer, app, report ID or account ID"
          />
        </label>
        {(["kind", "reason", "priority"] as const).map((k) => (
          <label key={k} className="grid gap-2">
            {{ kind: "Content", reason: "Reason", priority: "Priority" }[k]}
            <select name={k} className={field} defaultValue={f[k]}>
              <option value="">All</option>
              {Object.entries({ kind: kinds, reason: reasons, priority: priorities }[k]).map(
                ([key, value]) => (
                  <option key={key} value={key}>
                    {value}
                  </option>
                ),
              )}
            </select>
          </label>
        ))}
        <label className="grid gap-2">
          Submitted from
          <input type="date" className={field} name="from" defaultValue={f.from} />
        </label>
        <label className="grid gap-2">
          Through
          <input type="date" className={field} name="to" defaultValue={f.to} />
        </label>
        <div className="flex items-center gap-3">
          <button className="h-10 rounded-lg bg-primary px-4 text-sm text-primary-foreground">
            Apply
          </button>
          <Link prefetch={false} href={resolved ? base + "?resolved=true" : base}>
            Reset
          </Link>
        </div>
        {!resolved && (
          <label className="col-span-2 flex items-center gap-2">
            <input
              type="checkbox"
              name="overdue"
              value="yes"
              defaultChecked={f.overdue === "yes"}
            />
            Only open over 24 hours
          </label>
        )}
      </form>
      <p className="text-xs text-muted-foreground">
        Totals count individual reports. Open reports on the same content share one row with the highest
        priority and oldest overdue status. Open the case to see all reasons, including those outside your filters.
      </p>
      {invalid ? (
        <p role="alert">Choose an end date on or after the start date.</p>
      ) : (
        <>
          <section className="divide-y overflow-hidden rounded-xl border bg-card">
            <div className="hidden grid-cols-6 gap-3 bg-muted/50 px-4 py-3 text-xs font-medium lg:grid">
              <span>Reported developer</span>
              <span>Reporter</span>
              <span>Content</span>
              <span>Reason</span>
              <span>{resolved ? "Decision" : "Priority"}</span>
              <span>Submitted</span>
            </div>
            {items.slice(0, 20).map((r) => (
              <Link
                key={r.id}
                prefetch={false}
                href={base + "/" + r.id + "?" + queueParams(query)}
                className="grid grid-cols-2 items-center gap-3 p-4 text-sm wrap-anywhere hover:bg-muted/50 lg:grid-cols-6"
              >
                <span className="font-medium">
                  <span className="block text-xs text-muted-foreground lg:hidden">
                    Reported developer
                  </span>
                  {r.subject_name}
                </span>
                <span>
                  <span className="block text-xs text-muted-foreground lg:hidden">Reporter</span>
                  {r.case_size > 1 ? <strong>{r.case_size} reports</strong> : r.reporter_name}
                </span>
                <span>
                  {kinds[r.kind] ?? r.kind}
                  <span className="block text-xs text-muted-foreground">{r.app_title}</span>
                </span>
                <span>{reasons[r.category]}{r.case_size > 1 && <span className="block text-xs text-muted-foreground">View all reasons</span>}</span>
                <span className="capitalize">
                  {resolved ? decision(r.resolution) : <Priority level={r.priority} />}
                </span>
                <span className="text-xs text-muted-foreground">
                  {time(r.created_at)}
                  {r.overdue && (
                    <span className="block font-medium text-amber-700 dark:text-amber-300">
                      Over 24 hours
                    </span>
                  )}
                </span>
              </Link>
            ))}
            {!items.length && <p className="p-8 text-center text-sm">No matching reports.</p>}
          </section>
          <Pager page={page} more={items.length > 20} filters={f} />
        </>
      )}
    </>
  )
}
