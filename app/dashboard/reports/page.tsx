import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"
import { ReviewControls } from "./review-controls"

type ModerationReport = {
  id: string
  reporter: string
  subject: string
  message: string | null
  reply: string | null
  app: string | null
  target_kind: string
  content_snapshot: string
  reason: string
  created_at: string
  resolved: boolean
  reviewed_at: string | null
  reviewed_by: string | null
  resolution: string | null
}

const notices: Record<string, string> = {
  reviewed: "Report action recorded.",
  invalid: "Add a valid report and review note before submitting.",
  failed: "The report could not be updated. It may already be resolved or unavailable.",
}

function shortId(id: string | null) {
  return id ? `${id.slice(0, 8)}…${id.slice(-4)}` : "—"
}

function formatDate(value: string | null) {
  if (!value) return "—"
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("en-IN", { timeZone: "UTC" })
}

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ resolved?: string; notice?: string }>
}) {
  await requireAdmin()
  const { resolved: resolvedParam, notice } = await searchParams
  const resolved = resolvedParam === "true"
  const supabase = await createClient()
  const { data, error } = await supabase.rpc("moderation_reports", {
    p_resolved: resolved,
    p_limit: 50,
    p_offset: 0,
  })
  const reports = (data ?? []) as ModerationReport[]

  return (
    <div className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Content reports</h2>
              <p className="mt-1 text-sm text-muted-foreground">Review and document reports submitted in TwelveNest.</p>
            </div>
            <div className="flex gap-2" aria-label="Report status filter">
              <Link
                href="/dashboard/reports"
                aria-current={!resolved ? "page" : undefined}
                className={`rounded-md border px-3 py-2 text-sm ${!resolved ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted"}`}
              >
                Open
              </Link>
              <Link
                href="/dashboard/reports?resolved=true"
                aria-current={resolved ? "page" : undefined}
                className={`rounded-md border px-3 py-2 text-sm ${resolved ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted"}`}
              >
                Resolved
              </Link>
            </div>
          </div>

          {notice && notices[notice] ? (
            <p role="status" className={`rounded-md border px-4 py-3 text-sm ${notice === "reviewed" ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-amber-200 bg-amber-50 text-amber-900"}`}>
              {notices[notice]}
            </p>
          ) : null}

          {error ? (
            <Card>
              <CardHeader>
                <CardTitle>Could not load reports</CardTitle>
                <CardDescription>The protected report queue request failed. Refresh the page or check the Supabase connection.</CardDescription>
              </CardHeader>
            </Card>
          ) : reports.length === 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>{resolved ? "No resolved reports" : "No open reports"}</CardTitle>
                <CardDescription>{resolved ? "Reviewed reports will appear here." : "New reports submitted in TwelveNest will appear here."}</CardDescription>
              </CardHeader>
            </Card>
          ) : (
            <div className="grid gap-4">
              {reports.map((report) => (
                <Card key={report.id} className="min-w-0">
                  <CardHeader className="gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <CardTitle className="text-base">{report.target_kind || "Content"} report</CardTitle>
                        <Badge variant={report.resolved ? "secondary" : "outline"}>{report.resolved ? report.resolution || "Resolved" : "Open"}</Badge>
                      </div>
                      <CardDescription>Submitted {formatDate(report.created_at)} UTC</CardDescription>
                      {report.app && (
                        <Link prefetch={false} href={"/dashboard/apps/" + report.app} className="text-sm underline">
                          Review app listing
                        </Link>
                      )}
                    </div>
                    <details className="text-xs text-muted-foreground">
                      <summary className="cursor-pointer">Report IDs</summary>
                      <dl className="mt-2 grid gap-1 sm:text-right">
                        <div><dt className="inline">Reporter: </dt><dd className="inline font-mono">{shortId(report.reporter)}</dd></div>
                        <div><dt className="inline">Reported account: </dt><dd className="inline font-mono">{shortId(report.subject)}</dd></div>
                        {report.message ? <div><dt className="inline">Message: </dt><dd className="inline font-mono">{shortId(report.message)}</dd></div> : null}
                        {report.reply ? <div><dt className="inline">Reply: </dt><dd className="inline font-mono">{shortId(report.reply)}</dd></div> : null}
                        {report.app ? <div><dt className="inline">App: </dt><dd className="inline font-mono">{shortId(report.app)}</dd></div> : null}
                      </dl>
                    </details>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <section className="space-y-1">
                        <h3 className="text-sm font-medium">Reporter’s reason</h3>
                        <p className="whitespace-pre-wrap break-words rounded-md bg-muted/60 p-3 text-sm">{report.reason}</p>
                      </section>
                      <section className="space-y-1">
                        <h3 className="text-sm font-medium">Reported content snapshot</h3>
                        <p className="whitespace-pre-wrap break-words rounded-md bg-muted/60 p-3 text-sm">{report.content_snapshot || "No content snapshot was retained."}</p>
                      </section>
                    </div>
                    {report.resolved ? (
                      <p className="border-t pt-3 text-xs text-muted-foreground">
                        Reviewed {formatDate(report.reviewed_at)} UTC by {shortId(report.reviewed_by)}.
                      </p>
                    ) : (
                      <ReviewControls reportId={report.id} />
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
    </div>
  )
}
