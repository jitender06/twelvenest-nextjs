import { z } from "zod"
import { Heading, loadPanel, Metric, Unavailable } from "./metrics"

const overview = z.object({
  sampled: z.string(),
  members: z.number(),
  testers: z.number(),
  listed: z.number(),
  active: z.number(),
  finished: z.number(),
  reports: z.number(),
  growth: z.array(z.object({ date: z.string(), count: z.number() })).length(30),
})

export default async function DashboardPage() {
  const data = await loadPanel("overview", overview)
  if (!data) return <Unavailable title="Overview" />
  const peak = Math.max(1, ...data.growth.map((day) => day.count))
  const total = data.growth.reduce((sum, day) => sum + day.count, 0)
  return (
    <>
      <Heading title="Overview" sampled={data.sampled} minutes={5} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Metric label="Registered members" value={data.members} />
        <Metric label="Joined today" value={data.growth[29].count} />
        <Metric label="Testers active today" value={data.testers} />
        <Metric label="Listed apps" value={data.listed} />
        <Metric label="Active swaps" value={data.active} />
        <Metric label="Completed swaps" value={data.finished} />
      </div>
      <p className="text-xs text-muted-foreground">
        Active testers have at least one recorded check-in today. Days reset at midnight UTC.
      </p>
      <section className="rounded-xl border bg-card p-5 shadow-sm">
        <h2 className="font-semibold">New members</h2>
        <p className="text-sm text-muted-foreground">
          {total.toLocaleString("en-US")} over the last 30 days
        </p>
        <div className="mt-6 flex h-36 items-end gap-1 border-b">
          {data.growth.map(({ date, count }) => (
            <div
              key={date}
              className="group relative flex h-full flex-1 items-end justify-center"
              tabIndex={0}
              aria-label={date + ", " + count + " joined"}
            >
              <span className="absolute top-0 z-10 hidden whitespace-nowrap rounded bg-foreground px-2 py-1 text-xs text-background group-hover:block group-focus:block group-first:left-0 group-last:right-0">
                {date.slice(5)} · {count}
              </span>
              <div
                className={
                  count ? "w-full rounded-t bg-blue-600 dark:bg-blue-400" : "w-full bg-muted"
                }
                style={{ height: count ? (count / peak) * 80 + "%" : 2 }}
              />
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
          <span>{data.growth[0].date}</span>
          <span>Today</span>
        </div>
      </section>
      <Metric label="Open reports · Review queue" value={data.reports} href="/dashboard/reports" />
    </>
  )
}
