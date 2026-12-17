import Link from "next/link"
import { z } from "zod"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"
import { Metric, Unavailable } from "../metrics"
import { date, Pager, pageNumber, param, type Query } from "../users/shared"
import { Badge, Icon, listing, media } from "./shared"

const schema = z.object({
  stats: z.object({
    total: z.number(),
    listed: z.number(),
    recruiting: z.number(),
    hidden: z.number(),
  }),
  items: z.array(listing.extend({ swaps: z.number(), testers: z.number() })),
})
const input = "h-10 min-w-0 rounded-lg border bg-background px-3 text-sm font-normal"
const statuses = ["listed", "recruiting", "hidden", "archived", "restricted", "reported"]
export default async function Apps({ searchParams }: { searchParams: Promise<Query> }) {
  await requireAdmin()
  const query = await searchParams
  const page = pageNumber(query.page)
  const status = param(query.status)
  const filters = {
    q: param(query.q).slice(0, 254),
    country: param(query.country).toUpperCase().slice(0, 2),
    category: param(query.category).slice(0, 80),
    status: statuses.includes(status) ? status : "",
    since: z.string().date().catch("").parse(query.since),
  }
  const db = await createClient()
  const { data, error } = await db.rpc("admin_apps", {
    p_search: filters.q,
    p_country: filters.country,
    p_category: filters.category,
    p_status: filters.status,
    p_since: filters.since || null,
    p_page: page,
  })
  const parsed = schema.safeParse(data)
  if (error || !parsed.success) return <Unavailable title="Apps" />
  const { stats, items } = parsed.data
  const rows = items.slice(0, 20)
  const icons = await media(
    db,
    rows.map((a) => a.icon),
  )
  return (
    <>
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Apps</h1>
        <p className="text-sm text-muted-foreground">
          All registered apps · Totals cached for 5 minutes
        </p>
      </header>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Object.entries({
          Registered: stats.total,
          "Listed on Swap": stats.listed,
          "Recruiting on Swap": stats.recruiting,
          "Hidden or archived": stats.hidden,
        }).map(([label, value]) => (
          <Metric key={label} label={label} value={value} />
        ))}
      </div>
      <form
        key={JSON.stringify(filters)}
        className="grid grid-cols-2 items-end gap-3 rounded-xl border bg-card p-4 text-xs font-medium md:grid-cols-4 xl:grid-cols-6"
      >
        <label className="col-span-2 grid gap-2">
          Search apps
          <input
            type="search"
            name="q"
            className={input}
            maxLength={254}
            placeholder="App, package, developer or email"
            defaultValue={filters.q}
          />
        </label>
        <label className="grid gap-2">
          Developer country
          <input
            name="country"
            className={input}
            placeholder="IN"
            pattern="[A-Za-z]{2}"
            maxLength={2}
            defaultValue={filters.country}
          />
        </label>
        <label className="grid gap-2">
          Category
          <input name="category" className={input} maxLength={80} defaultValue={filters.category} />
        </label>
        <label className="grid gap-2">
          Status
          <select name="status" className={input} defaultValue={filters.status}>
            <option value="">All statuses</option>
            {statuses.map((s) => (
              <option value={s} key={s}>
                {s === "reported" ? "Open reports" : s[0].toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2">
          Added since
          <input className={input} type="date" name="since" defaultValue={filters.since} />
        </label>
        <div className="col-span-full flex items-center gap-4 text-sm">
          <button className="rounded-lg bg-primary px-5 py-2 text-primary-foreground">
            Apply filters
          </button>
          <Link prefetch={false} href="/dashboard/apps">
            Reset
          </Link>
        </div>
      </form>
      <section className="divide-y rounded-xl border bg-card text-sm">
        <div className="hidden grid-cols-[2fr_1.3fr_1fr_1fr_1fr] gap-3 rounded-t-xl bg-muted/60 p-4 text-xs text-muted-foreground lg:grid">
          {["App", "Developer", "Testers / goal", "Active swaps", "Status"].map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        {rows.map((a) => (
          <Link
            key={a.id}
            href={"/dashboard/apps/" + a.id}
            prefetch={false}
            className="grid grid-cols-2 items-center gap-3 p-4 hover:bg-muted/50 lg:grid-cols-[2fr_1.3fr_1fr_1fr_1fr]"
          >
            <div className="col-span-2 flex min-w-0 items-center gap-3 lg:col-span-1">
              <Icon src={icons.get(a.icon ?? "")} title={a.title} />
              <div className="min-w-0">
                <p className="truncate font-semibold">{a.title}</p>
                <p className="truncate text-xs text-muted-foreground">{a.package}</p>
              </div>
            </div>
            <div className="truncate">
              {a.country} {a.developer}
              <p className="text-xs text-muted-foreground">{date(a.created_at)}</p>
            </div>
            <div>
              {a.testers} / {a.target_testers}
              <span className="lg:hidden"> testers</span>
              <progress
                className="block h-1.5 w-20 accent-primary"
                aria-label="Tester progress"
                value={Math.min(a.testers, a.target_testers)}
                max={a.target_testers}
              />
            </div>
            <div>
              {a.swaps}
              <span className="lg:hidden"> active swaps</span>
            </div>
            <div>
              <Badge app={a} />
            </div>
          </Link>
        ))}
        {!rows.length && (
          <p className="p-8 text-center text-muted-foreground">No matching apps on this page.</p>
        )}
      </section>
      <Pager page={page} more={items.length > 20} filters={filters} />
    </>
  )
}
