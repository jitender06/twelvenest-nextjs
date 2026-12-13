export default function DashboardLoading() {
  return (
    <div aria-busy="true" aria-label="Loading dashboard content" className="space-y-6">
      <div className="space-y-2">
        <div className="h-7 w-48 animate-pulse rounded-md bg-muted" />
        <div className="h-4 w-72 max-w-full animate-pulse rounded-md bg-muted" />
      </div>
      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <div className="mb-5 h-5 w-36 animate-pulse rounded-md bg-muted" />
        <div className="h-4 w-full max-w-xl animate-pulse rounded-md bg-muted" />
      </div>
    </div>
  )
}
