import { z } from "zod"
import { Heading, loadPanel, Unavailable } from "../metrics"

const storage = z.object({
  sampled: z.string(),
  database: z.number(),
  groups: z.array(
    z.object({ label: z.string(), files: z.number(), bytes: z.number(), unknown_size: z.number() }),
  ),
})

function size(bytes: number) {
  if (bytes === 0) return "0 MB"
  if (bytes < 100000) return "<0.1 MB"
  return (bytes / 1000000).toLocaleString("en-US", { maximumFractionDigits: 1 }) + " MB"
}

function Capacity({ label, used, limit }: { label: string; used: number; limit: number }) {
  const percent = (used / limit) * 100
  const [status, color] =
    percent >= 95
      ? ["Critical", "bg-red-600"]
      : percent >= 85
        ? ["High", "bg-orange-600"]
        : percent >= 70
          ? ["Watch", "bg-amber-500"]
          : ["Within range", "bg-blue-600"]
  return (
    <section className="rounded-xl border bg-card p-5 shadow-sm">
      <h2 className="font-semibold">{label}</h2>
      <div className="my-4 flex flex-wrap items-baseline gap-2">
        <strong className="text-2xl tracking-tight">{size(used)}</strong>
        <span className="text-sm text-muted-foreground">of {size(limit)}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={"h-full rounded-full " + color}
          style={{ width: Math.min(100, percent) + "%" }}
        />
      </div>
      <p className="mt-2 text-sm">
        {percent.toFixed(1)}% · {status}
      </p>
    </section>
  )
}

export default async function StoragePage() {
  const data = await loadPanel("storage", storage)
  if (!data) return <Unavailable title="Storage" />
  const bytes = data.groups.reduce((sum, group) => sum + group.bytes, 0)
  const unknown = data.groups.reduce((sum, group) => sum + group.unknown_size, 0)
  return (
    <>
      <Heading title="Storage" sampled={data.sampled} minutes={30} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Capacity label="Database" used={data.database} limit={500000000} />
        <Capacity label="Uploaded files" used={bytes} limit={1000000000} />
      </div>
      <section className="rounded-xl border bg-card p-5">
        <h2 className="mb-3 font-semibold">File breakdown</h2>
        {data.groups.length ? (
          <table className="w-full text-left text-sm tabular-nums">
            <thead className="text-muted-foreground">
              <tr>
                <th className="py-2">Category</th>
                <th className="text-right">Files</th>
                <th className="text-right">Size</th>
              </tr>
            </thead>
            <tbody>
              {data.groups.map((group) => (
                <tr className="border-t" key={group.label}>
                  <td className="py-3">{group.label}</td>
                  <td className="text-right">{group.files.toLocaleString("en-US")}</td>
                  <td className="text-right">{size(group.bytes)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-muted-foreground">No files stored.</p>
        )}
        {unknown > 0 && (
          <p className="text-sm text-amber-700">
            Sizes unavailable for {unknown} files. Totals exclude those bytes.
          </p>
        )}
      </section>
      <p className="text-sm leading-6 text-muted-foreground">
        Estimates for this project against Free plan limits. For shared organization quotas and
        monthly bandwidth, open Usage in the{" "}
        <a href="https://supabase.com/dashboard" className="underline">
          Supabase dashboard
        </a>
        .
      </p>
    </>
  )
}
