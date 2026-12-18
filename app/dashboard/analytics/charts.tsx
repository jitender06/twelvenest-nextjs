import type { Summary } from "./data"
export const panel = "rounded-xl border bg-card p-4 shadow-sm sm:p-5"
export const muted = "text-sm text-muted-foreground"

export function Trend({ days }: Pick<Summary, "days">) {
  const peak = Math.max(1, ...days.flatMap((d) => [d.received, d.reviewed]))
  return (
    <section className={panel}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Daily reports</h2>
        <div className="flex gap-4 text-xs">
          <span className="flex items-center gap-2">
            <i className="size-2 rounded-full bg-blue-600" />
            Received
          </span>
          <span className="flex items-center gap-2">
            <i className="size-2 rounded-full bg-teal-500" />
            Resolved
          </span>
        </div>
      </div>
      <p className={muted}>Resolved counts include reports submitted before this period.</p>
      <div aria-hidden="true" className="mt-5 flex gap-2 text-xs text-muted-foreground">
        <div className="flex h-36 flex-col justify-between">
          <span>{peak}</span>
          <span>0</span>
        </div>
        <div className="relative min-w-0 flex-1">
          <div className="absolute inset-x-0 top-0 h-36 border-y">
            <div className="mt-[72px] border-t border-dashed" />
          </div>
          <div className="relative flex h-36 items-end">
            {days.map((d) => (
              <div
                className="flex h-full flex-1 items-end justify-center hover:bg-muted/50"
                key={d.day}
                title={d.day + " · " + d.received + " received, " + d.reviewed + " resolved"}
              >
                {(["received", "reviewed"] as const).map((k) => (
                  <div
                    key={k}
                    className={
                      "w-[42%] max-w-5 rounded-t-sm " +
                      (k === "received" ? "bg-blue-600" : "bg-teal-500")
                    }
                    style={{ height: d[k] ? Math.max(1, (d[k] * 100) / peak) + "%" : 0 }}
                  />
                ))}
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between">
            <span>{days[0].day}</span>
            <span>{days[days.length - 1].day}</span>
          </div>
        </div>
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-medium">Daily counts</summary>
        <div className="max-h-60 overflow-auto">
          <table className="w-full text-right tabular-nums">
            <thead className="sticky top-0 bg-card">
              <tr>
                <th className="text-left">Date (UTC)</th>
                <th>Received</th>
                <th>Resolved</th>
              </tr>
            </thead>
            <tbody>
              {days.map((d) => (
                <tr key={d.day} className="border-t">
                  <td className="py-2 text-left">{d.day}</td>
                  <td>{d.received}</td>
                  <td>{d.reviewed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  )
}

export function Breakdown({
  title,
  counts,
  labels,
}: {
  title: string
  counts: Record<string, number>
  labels: Record<string, string>
}) {
  const rows = Object.entries(counts).sort((a, b) => b[1] - a[1])
  const total = rows.reduce((sum, [, count]) => sum + count, 0)
  return (
    <section className={panel}>
      <h2 className="mb-4 font-semibold">{title}</h2>
      {!total ? (
        <p className={muted}>No activity in this period.</p>
      ) : (
        <dl className="space-y-3">
          {rows.map(([key, count]) => (
            <div key={key}>
              <div className="flex justify-between gap-2 text-sm">
                <dt>{labels[key] ?? key}</dt>
                <dd className="font-medium tabular-nums">{count}</dd>
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-blue-600"
                  style={{ width: (count / total) * 100 + "%" }}
                />
              </div>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}
