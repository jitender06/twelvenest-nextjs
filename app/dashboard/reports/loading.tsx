export default function ReportsLoading() {
  return (
    <div aria-busy="true" aria-label="Loading reports" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="h-7 w-48 animate-pulse rounded-md bg-muted" />
          <div className="h-4 w-72 max-w-full animate-pulse rounded-md bg-muted" />
        </div>
        <div className="h-9 w-36 animate-pulse rounded-md bg-muted" />
      </div>
      {[0, 1, 2].map((item) => (
        <div key={item} className="space-y-4 rounded-xl border bg-card p-5 shadow-sm">
          <div className="h-5 w-40 animate-pulse rounded-md bg-muted" />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="h-24 animate-pulse rounded-md bg-muted" />
            <div className="h-24 animate-pulse rounded-md bg-muted" />
          </div>
        </div>
      ))}
    </div>
  )
}
