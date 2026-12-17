import Link from "next/link"
import { z } from "zod"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"
import { Metric, Unavailable } from "../metrics"
import { date, member, Pager, pageNumber, param, Status, type Query } from "./shared"

const list = z.object({
  stats: z.object({
    total: z.number(),
    active: z.number(),
    recent: z.number(),
    suspended: z.number(),
  }),
  members: z.array(member.extend({ apps: z.number(), swaps: z.number() })),
})
const field = "h-10 w-full rounded-lg border bg-background px-3 text-sm font-normal"
export default async function Users({ searchParams }: { searchParams: Promise<Query> }) {
  await requireAdmin()
  const params = await searchParams
  const page = pageNumber(params.page)
  const filters = {
    q: param(params.q).slice(0, 254),
    country: param(params.country).toUpperCase().slice(0, 2),

    joined: z.string().date().catch("").parse(params.joined),
    seen: z.string().date().catch("").parse(params.seen),
  }
  const status = param(params.status)
  const search = { ...filters, status: status === "active" || status === "suspended" ? status : "" }
  const db = await createClient()
  const { data, error } = await db.rpc("admin_users", {
    p_search: search.q,
    p_country: search.country,
    p_status: search.status,
    p_joined: search.joined || null,
    p_seen: search.seen || null,
    p_page: page,
  })
  const parsed = list.safeParse(data)
  if (error || !parsed.success) return <Unavailable title="Users" />
  const { stats, members } = parsed.data
  return (
    <>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
        <p className="text-sm text-muted-foreground">
          All registered accounts · UTC · Totals cached for 5 minutes
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label="Members" value={stats.total} />
        <Metric label="Testers today" value={stats.active} />
        <Metric label="Joined in 7 days" value={stats.recent} />
        <Metric label="Suspended" value={stats.suspended} />
      </div>
      <form
        key={JSON.stringify(search)}
        className="grid grid-cols-2 items-end gap-3 rounded-xl border bg-card p-4 text-xs font-medium md:grid-cols-4 xl:grid-cols-6"
      >
        <label className="col-span-2 grid gap-2">
          Search users
          <input
            type="search"
            className={field}
            placeholder="Name, email or user ID"
            name="q"
            maxLength={254}
            defaultValue={search.q}
          />
        </label>
        <label className="grid gap-2">
          Country code
          <input
            name="country"
            placeholder="IN"
            className={field}
            maxLength={2}
            pattern="[A-Za-z]{2}"
            defaultValue={search.country}
          />
        </label>
        <label className="grid gap-2">
          Status
          <select name="status" className={field} defaultValue={search.status}>
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </label>
        <label className="grid min-w-0 gap-2">
          Joined since
          <input
            className={field + " min-w-0"}
            name="joined"
            type="date"
            defaultValue={search.joined}
          />
        </label>
        <label className="grid min-w-0 gap-2">
          Signed in since
          <input
            className={field + " min-w-0"}
            name="seen"
            type="date"
            defaultValue={search.seen}
          />
        </label>
        <div className="col-span-full flex items-center gap-4 text-sm">
          <button className="rounded-lg bg-primary px-5 py-2 text-primary-foreground">
            Apply filters
          </button>
          <Link href="/dashboard/users" prefetch={false}>
            Reset
          </Link>
        </div>
      </form>
      <div className="overflow-hidden rounded-xl border bg-card text-sm">
        <div className="hidden grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr] bg-muted/60 p-4 text-xs font-medium text-muted-foreground lg:grid">
          {["Member", "Apps", "Active swaps", "Karma", "Last sign-in", "Status"].map((x) => (
            <span key={x}>{x}</span>
          ))}
        </div>
        {members.slice(0, 20).map((m) => (
          <Link
            key={m.id}
            prefetch={false}
            href={"/dashboard/users/" + m.id}
            className="grid grid-cols-3 items-center gap-y-2 border-t p-4 hover:bg-muted/50 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr]"
          >
            <div className="col-span-2 min-w-0 pr-2 lg:col-span-1">
              <p className="truncate font-semibold">{m.name}</p>
              <span className="text-xs text-muted-foreground">
                {m.country || "—"} · Joined {date(m.joined)}
              </span>
            </div>
            <span>
              {m.apps}
              <span className="lg:hidden"> apps</span>
            </span>
            <span>
              {m.swaps}
              <span className="lg:hidden"> swaps</span>
            </span>
            <span>
              {m.karma}
              <span className="lg:hidden"> karma</span>
            </span>
            <span className="text-xs">
              <span className="lg:hidden">Sign-in </span>
              {date(m.seen)}
            </span>
            <div>
              <Status suspended={m.suspended} />
            </div>
          </Link>
        ))}
        {!members.length && (
          <p className="p-8 text-center text-muted-foreground">
            No users on this page. Try another filter.
          </p>
        )}
      </div>
      <Pager page={page} more={members.length > 20} filters={search} />
    </>
  )
}
