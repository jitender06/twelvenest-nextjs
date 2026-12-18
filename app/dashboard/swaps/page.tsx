import Link from "next/link"
import { z } from "zod"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"
import { Unavailable } from "../metrics"
import { date, Pager, pageNumber, param, type Query } from "../users/shared"

const labels = {
  accepted: "Active",
  pending: "Pending",
  finished: "Completed",
  dropped: "Ended early",
  cancelled: "Cancelled",
  declined: "Declined",
  expired: "Expired",
}
const person = z.object({
  user: z.string().uuid(),
  name: z.string().nullable(),
  app: z.string().uuid(),
  title: z.string(),
  package: z.string(),
  days: z.array(z.string().date()),
})
const result = z.object({
  today: z.string().date(),
  items: z.array(
    z.object({
      id: z.string().uuid(),
      status: z.enum([
        "accepted",
        "pending",
        "finished",
        "dropped",
        "cancelled",
        "declined",
        "expired",
      ]),
      created: z.string(),
      started: z.string().nullable(),
      first: z.string().date().nullable(),
      people: z.tuple([person, person]),
    }),
  ),
})
type Swap = z.infer<typeof result>["items"][number]

function SwapCard({ swap, today }: { swap: Swap; today: string }) {
  const calendar = swap.first
    ? Array.from({ length: 14 }, (_, i) =>
        new Date(Date.parse(swap.first!) + i * 86400000).toISOString().slice(0, 10),
      )
    : []
  const index = swap.status === "accepted" ? calendar.indexOf(today) : -1
  return (
    <article className="overflow-hidden rounded-xl border bg-card shadow-sm">
      <header className="flex flex-wrap items-center gap-3 border-b bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
        <span
          className={
            swap.status === "accepted"
              ? "font-semibold text-emerald-700 dark:text-emerald-400"
              : "font-semibold text-foreground"
          }
        >
          {labels[swap.status]}
        </span>
        <span>Requested {date(swap.created)}</span>
        {swap.first && (
          <span>
            {date(swap.first)} – {date(calendar[13])}
          </span>
        )}
        {index >= 0 && <span className="ml-auto">Day {index + 1} of 14</span>}
      </header>
      <div className="grid divide-y md:grid-cols-2 md:divide-x md:divide-y-0">
        {swap.people.map((p, i) => {
          const done = p.days.includes(today)
          let missed = 0
          for (let d = index - 1; d >= 0 && !p.days.includes(calendar[d]); d--) missed++
          return (
            <section key={p.user} className="min-w-0 space-y-3 p-4">
              <div className="text-xs text-muted-foreground">
                {i === 0 ? "Sender" : "Recipient"} ·{" "}
                <Link
                  prefetch={false}
                  className="break-all hover:underline"
                  href={"/dashboard/users/" + p.user}
                >
                  {p.name || "Developer"}
                </Link>
              </div>
              <div>
                <Link
                  prefetch={false}
                  href={"/dashboard/apps/" + p.app}
                  className="break-words font-semibold hover:underline"
                >
                  {p.title}
                </Link>
                <p className="break-all text-xs text-muted-foreground">{p.package}</p>
              </div>
              {swap.first && (
                <>
                  <div className="flex flex-wrap justify-between gap-2 text-xs">
                    <span className="break-words">
                      Testing {swap.people[1 - i].title} · {p.days.length}/14
                    </span>
                    {index >= 0 &&
                      (done ? (
                        <span className="text-emerald-600">Checked in today</span>
                      ) : missed >= 2 ? (
                        <span className="font-medium text-amber-700 dark:text-amber-400">
                          Inactive for {missed} days
                        </span>
                      ) : (
                        <span>Pending today</span>
                      ))}
                  </div>
                  <div className="flex gap-1">
                    {calendar.map((day, d) => {
                      const checked = p.days.includes(day)
                      const hint = day + (checked ? " · Recorded" : " · No record")
                      return (
                        <span
                          key={day}
                          title={hint}
                          aria-label={hint}
                          role="img"
                          className={
                            "flex h-6 flex-1 items-center justify-center rounded text-[10px] " +
                            (checked
                              ? "bg-emerald-700 text-white"
                              : "bg-muted text-muted-foreground") +
                            (d === index ? " ring-1 ring-primary" : "")
                          }
                        >
                          {d + 1}
                        </span>
                      )
                    })}
                  </div>
                </>
              )}
            </section>
          )
        })}
      </div>
      <details className="border-t px-4 py-3 text-xs text-muted-foreground">
        <summary className="cursor-pointer">Swap record</summary>
        <p className="mt-2 break-all">ID · {swap.id}</p>
        <p>Requested · {new Date(swap.created).toUTCString()}</p>
        {swap.started && <p>Started · {new Date(swap.started).toUTCString()}</p>}
      </details>
    </article>
  )
}

export default async function Swaps({ searchParams }: { searchParams: Promise<Query> }) {
  await requireAdmin()
  const query = await searchParams
  const page = pageNumber(query.page)
  const status = param(query.status)
  const filters = {
    q: param(query.q).trim().slice(0, 120),
    status: Object.hasOwn(labels, status) ? status : "",
  }
  const db = await createClient()
  const { data, error } = await db.rpc("admin_swaps", {
    p_search: filters.q,
    p_status: filters.status,
    p_page: page,
  })
  const parsed = result.safeParse(data)
  if (error || !parsed.success) return <Unavailable title="Swaps" />
  const { today, items } = parsed.data
  return (
    <>
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Swaps</h1>
        <p className="text-sm text-muted-foreground">
          Read only · Green days show recorded check-ins. Today is outlined. All dates use UTC.
        </p>
      </header>
      <form key={JSON.stringify(filters)} className="flex flex-wrap items-center gap-3 text-sm">
        <input
          aria-label="Search swaps"
          type="search"
          name="q"
          defaultValue={filters.q}
          maxLength={120}
          placeholder="App, package, developer or swap ID"
          className="h-10 min-w-0 grow rounded-lg border bg-background px-3"
        />
        <select
          aria-label="Swap status"
          name="status"
          defaultValue={filters.status}
          className="h-10 rounded-lg border bg-background px-3"
        >
          <option value="">All statuses</option>
          {Object.entries(labels).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <button className="h-10 rounded-lg bg-primary px-4 text-primary-foreground">Search</button>
        <Link href="/dashboard/swaps" prefetch={false}>
          Reset
        </Link>
      </form>
      {!items.length && (
        <p className="rounded-xl border p-8 text-center text-sm">No swaps found.</p>
      )}
      {items.slice(0, 20).map((s) => (
        <SwapCard key={s.id} swap={s} today={today} />
      ))}
      <Pager page={page} more={items.length > 20} filters={filters} />
    </>
  )
}
