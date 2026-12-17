import { z } from "zod"
import { dateTime, Heading, loadPanel, Metric, Unavailable } from "../metrics"

const health = z.object({
  sampled: z.string(),
  pending: z.number(),
  exhausted: z.number(),
  images: z.number(),
  imageRetries: z.number(),
  deletions: z.number(),
  deletionRetries: z.number(),
  jobs: z
    .array(z.object({ name: z.string(), status: z.string(), last: z.string().nullable() }))
    .nullable(),
})

export default async function HealthPage() {
  const data = await loadPanel("health", health)
  if (!data) return <Unavailable title="System health" />
  return (
    <>
      <Heading title="System health" sampled={data.sampled} minutes={2} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Metric label="Pending pushes" value={data.pending} />
        <Metric label="Image cleanup jobs" value={data.images} />
        <Metric label="Account deletions queued" value={data.deletions} />
        <Metric label="Push retries exhausted" value={data.exhausted} warn />
        <Metric label="Image jobs retried" value={data.imageRetries} warn />
        <Metric label="Deletion jobs retried" value={data.deletionRetries} warn />
      </div>
      <section className="rounded-xl border bg-card p-5">
        <h2 className="font-semibold">Scheduled jobs</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Last database run. A successful run does not confirm delivery to a phone.
        </p>
        {data.jobs ? (
          <ul className="mt-3 divide-y">
            {data.jobs.map((job) => (
              <li key={job.name} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <h3 className="text-sm font-medium">{job.name}</h3>
                  {job.last && (
                    <p className="text-xs text-muted-foreground">{dateTime(job.last)}</p>
                  )}
                </div>
                <span
                  className={
                    "rounded-full px-2.5 py-1 text-xs font-medium capitalize " +
                    (job.status === "succeeded"
                      ? "bg-emerald-100 text-emerald-900"
                      : job.status === "running"
                        ? "bg-blue-100 text-blue-900"
                        : "bg-amber-100 text-amber-900")
                  }
                >
                  {job.status}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm">Run history unavailable. Check Cron in Supabase.</p>
        )}
      </section>
    </>
  )
}
