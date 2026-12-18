import { NotificationTabs } from "./tabs"
import Link from "next/link"
import { z } from "zod"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"
import { Metric, Unavailable } from "../metrics"
import { Pager, pageNumber, param, type Query } from "../users/shared"
import { types, label, statuses, status, base, QueueBadge, timestamp } from "./shared"

const metrics = {
  today: "Created today",
  devices: "Active devices",
  disabled: "Push turned off by user",
  pending: "Pending jobs",
  retry: "Jobs at 1–7 attempts",
  exhausted: "Jobs at 8 attempts",
}
const result = z.object({
  sampled: z.string(),
  stats: z.object({
    today: z.number(),
    devices: z.number(),
    disabled: z.number(),
    pending: z.number(),
    retry: z.number(),
    exhausted: z.number(),
  }),
  items: z.array(
    base.extend({
      id: z.string().uuid(),
      email: z.string().nullable(),
      queue: z.array(status).nullable(),
    }),
  ),
})
const field = "h-10 w-full min-w-0 rounded-lg border bg-background px-2 text-sm font-normal"
export default async function Notifications({ searchParams }: { searchParams: Promise<Query> }) {
  await requireAdmin()
  const params = await searchParams
  const page = pageNumber(params.page)
  const day = z.string().date().catch("")
  const filters = {
    q: param(params.q).slice(0, 254),
    kind: param(params.kind).slice(0, 80),
    seen: z.enum(["seen", "unseen", ""]).catch("").parse(params.seen),
    queue: status.optional().catch(undefined).parse(params.queue) ?? "",
    from: day.parse(params.from),
    to: day.parse(params.to),
  }
  const invalid = filters.from && filters.to && filters.from > filters.to
  const db = await createClient()
  const { data, error } = await db.rpc("admin_notifications", {
    p_search: filters.q,
    p_kind: filters.kind,
    p_seen: filters.seen ? filters.seen === "seen" : null,
    p_queue: filters.queue,
    p_from: invalid ? null : filters.from || null,
    p_to: invalid ? null : filters.to || null,
    p_page: page,
  })
  const parsed = result.safeParse(data)
  if (error || !parsed.success) return <Unavailable title="Notifications" />
  const { stats, sampled, items } = parsed.data
  return (
    <>
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Notifications</h1>
        <p className="text-sm text-muted-foreground">
          All recipients · Summary cached for 5 minutes · {timestamp(sampled)}
        </p>
      </header>
      <NotificationTabs />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {(Object.keys(metrics) as (keyof typeof metrics)[]).map((k) => (
          <Metric
            key={k}
            label={metrics[k]}
            value={stats[k]}
            warn={k === "exhausted" && stats[k] > 0}
          />
        ))}
      </div>
      <form
        key={JSON.stringify(filters)}
        className="grid grid-cols-2 items-end gap-3 rounded-xl border bg-card p-4 text-xs font-medium md:grid-cols-4"
      >
        <label className="col-span-2 grid gap-2">
          Recipient
          <input
            name="q"
            type="search"
            defaultValue={filters.q}
            maxLength={254}
            placeholder="Developer name or email"
            className={field}
          />
        </label>
        <label className="grid gap-2">
          Type
          <select className={field} name="kind" defaultValue={filters.kind}>
            <option value="">All types</option>
            {Object.entries(types).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2">
          Inbox
          <select className={field} name="seen" defaultValue={filters.seen}>
            <option value="">All</option>
            <option value="seen">Seen</option>
            <option value="unseen">Unseen</option>
          </select>
        </label>
        <label className="grid gap-2">
          Push queue
          <select name="queue" className={field} defaultValue={filters.queue}>
            <option value="">All jobs</option>
            {Object.entries(statuses).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2">
          From (UTC)
          <input type="date" name="from" defaultValue={filters.from} className={field} />
        </label>
        <label className="grid gap-2">
          Through (UTC)
          <input type="date" name="to" defaultValue={filters.to} className={field} />
        </label>
        <div className="flex items-center gap-3">
          <button className="h-10 rounded-lg bg-primary px-4 text-primary-foreground">Apply</button>
          <Link prefetch={false} href="/dashboard/notifications">
            Reset
          </Link>
        </div>
      </form>
      <section className="space-y-2">
        <h2 className="font-semibold">Inbox history</h2>
        <p className="text-sm text-muted-foreground">
          One notification can have several device jobs. Unknown means no job remains in the queue.
          Delivery cannot be confirmed.
        </p>
        {invalid ? (
          <p role="alert">Choose an end date on or after the start date.</p>
        ) : (
          <>
            <div className="divide-y overflow-hidden rounded-xl border bg-card">
              <div className="hidden bg-muted/50 px-4 py-3 text-xs font-semibold lg:grid lg:grid-cols-6">
                <span className="col-span-2">Recipient</span>
                <span>Type</span>
                <span>Inbox</span>
                <span>Push queue</span>
                <span>Created</span>
              </div>
              {items.slice(0, 20).map((n) => (
                <Link
                  key={n.id}
                  prefetch={false}
                  href={"/dashboard/notifications/" + n.id}
                  className="grid grid-cols-2 items-center gap-y-2 px-4 py-3 text-sm hover:bg-muted/50 lg:grid-cols-6"
                >
                  <span className="col-span-2 break-all pr-2 font-medium">
                    {n.name || "Developer"}
                    <span className="block text-xs font-normal text-muted-foreground">
                      {n.email}
                    </span>
                  </span>
                  <span>{label(n.kind)}</span>
                  <span>{n.seen ? "Seen" : "Unseen"}</span>
                  <span className="flex flex-wrap gap-1">
                    {(n.queue ?? ["unknown" as const]).map((v) => (
                      <QueueBadge key={v} value={v} />
                    ))}
                  </span>
                  <span className="text-xs text-muted-foreground">{timestamp(n.created)}</span>
                </Link>
              ))}
              {!items.length && <p className="p-8 text-center text-sm">No notifications found.</p>}
            </div>
            <Pager page={page} more={items.length > 20} filters={filters} />
          </>
        )}
      </section>
    </>
  )
}
