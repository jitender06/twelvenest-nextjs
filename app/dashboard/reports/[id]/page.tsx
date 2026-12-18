import { decision } from "../shared"
import { EvidenceGallery } from "./evidence-gallery"
import { reasons } from "../shared"
import Link from "next/link"
import { notFound } from "next/navigation"
import { z } from "zod"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"
import { Unavailable } from "../../metrics"
import { pageNumber, Status, type Query } from "../../users/shared"
import { row, kinds, time, Priority, queueParams } from "../shared"
import { ReviewControls } from "../review-controls"

const detail = row.extend({
  related: z.object({
    total: z.number(),
    people: z.number(),
    version: z.string(),
    items: z.array(z.object({
      id: z.string().uuid(),
      name: z.string(),
      category: row.shape.category,
      time: z.string(),
      explanation: z.string().nullable(),
    })),
  }).nullish(),
  reporter: z.string().uuid(),
  subject: z.string().uuid(),
  resolved: z.boolean(),
  reviewed_at: z.string().nullable(),
  reviewer: z.string().nullable(),
  reason: z.string(),
  explanation: z.string().nullable(),
  posted_at: z.string().nullable(),
  legacy: z.boolean(),
  available: z.boolean(),
  hidden: z.boolean(),
  reporters: z.number(),
  media: z.array(
    z.object({
      bucket: z.enum(["community", "app-images"]).nullable(),
      path: z.string().nullable(),
    }),
  ),
  snapshot: z.string().nullable(),
  saved: z.boolean(),
  note: z.string().nullable(),
  super_admin: z.boolean(),
  can_hide: z.boolean(),
  can_suspend: z.boolean(),
  limited_until: z.string().nullable().optional(),
  suspended: z.boolean(),
  actioned: z.number(),
  trade_id: z.string().uuid().nullable(),
  app_id: z.string().uuid().nullable(),
})
export default async function ReportDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<Query>
}) {
  await requireAdmin()
  const { id } = await params
  if (!z.string().uuid().safeParse(id).success) notFound()
  const query = await searchParams
  const db = await createClient()
  const memberPage = pageNumber(query.memberPage)
  const { data, error } = await db.rpc("admin_report_case", { p_id: id, p_page: memberPage })
  if (!error && !data) notFound()
  const parsed = detail.safeParse(data)
  if (error || !parsed.success) return <Unavailable title="Report" />
  const r = parsed.data
  // The server resolves paths from the staff-only RPC. Never sign client-supplied paths.
  const bucket = r.kind === "app" ? "app-images" : "community"
  const paths = r.media.flatMap((m) =>
    m.bucket === bucket && m.path?.startsWith(r.subject + "/") && !m.path.includes("..")
      ? [m.path]
      : [],
  )
  const urls = new Map<string, string>()
  if (paths.length) {
    const signed = await db.storage
      .from(bucket)
      .createSignedUrls(paths, 300)
      .catch(() => null)
    for (const file of signed?.data ?? [])
      if (file.path && file.signedUrl && !file.error) urls.set(file.path, file.signedUrl)
  }
  const back = queueParams({ ...query, resolved: query.resolved ?? String(r.resolved) })
  return (
    <>
      <Link className="text-sm underline" prefetch={false} href={"/dashboard/reports?" + back}>
        ← Back to reports
      </Link>
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">
            {kinds[r.kind] ?? r.kind} report
          </h1>
          {r.resolved ? (
            <span className="rounded-full bg-muted px-3 py-1 text-sm capitalize">
              {decision(r.resolution)}
            </span>
          ) : (
            <Priority level={r.priority} />
          )}
        </div>
        <p className="break-all text-xs text-muted-foreground">
          Submitted {time(r.created_at)} · {r.id}
        </p>
      </header>
      <div className="grid gap-3 md:grid-cols-2">
        {(["subject", "reporter"] as const).map((key) => (
          <section
            key={key}
            className="space-y-2 rounded-xl border bg-card p-4 text-sm wrap-anywhere"
          >
            <h2 className="text-xs text-muted-foreground">
              {key === "subject" ? "Reported developer" : "Reporter"}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              {r.super_admin ? (
                <Link
                  prefetch={false}
                  className="font-semibold underline"
                  href={"/dashboard/users/" + r[key]}
                >
                  {key === "subject" ? r.subject_name : r.reporter_name}
                </Link>
              ) : (
                <strong>{key === "subject" ? r.subject_name : r.reporter_name}</strong>
              )}
              {key === "subject" && <Status suspended={r.suspended} />}
            </div>
            <p className="text-xs text-muted-foreground">{r[key]}</p>
            {key === "subject" && r.limited_until && (
              <p className="font-medium">Posting paused until {time(r.limited_until)}</p>
            )}
            {key === "subject" && <p>Other reports resulting in action · {r.actioned}</p>}
          </section>
        ))}
      </div>
      <section className="space-y-4 rounded-xl border bg-card p-5 text-sm wrap-anywhere">
        <h2 className="font-semibold">Reporter’s reason</h2>
        <p className="whitespace-pre-wrap first-letter:uppercase">
          {r.category === "other" ? r.reason : reasons[r.category]}
        </p>
        {r.explanation && <p className="whitespace-pre-wrap border-l-2 pl-3">{r.explanation}</p>}
        <p className="text-xs text-muted-foreground">
          Distinct reporters with open reports on this target · {r.reporters}
        </p>
        <h2 className="font-semibold">
          {r.saved ? "Content at the time of reporting" : "Reported content"}
        </h2>
        <p className="whitespace-pre-wrap rounded-lg bg-muted/50 p-4">
          {r.snapshot || "No text is available for this report."}
        </p>
        <p className="text-xs text-muted-foreground">
          {!r.available
            ? "Original unavailable"
            : r.hidden
              ? "Hidden"
              : r.suspended && r.kind === "user"
                ? "Suspended"
                : "Original available"}
          {r.posted_at && " · Created " + time(r.posted_at)}
        </p>
        {r.media.length > 0 && (
          <section className="space-y-2">
            <h2 className="font-semibold">Image evidence</h2>
            <p className="text-xs text-muted-foreground">
              {r.legacy
                ? "Older report. These files were linked when evidence tracking began."
                : "Original attachments linked at submission."}{" "}
              Access links expire after five minutes. Refresh to renew.
            </p>
            <EvidenceGallery
              urls={r.media.map((m) => (m.path ? (urls.get(m.path) ?? null) : null))}
            />
          </section>
        )}
        {!r.saved && r.snapshot && (
          <p className="text-xs text-muted-foreground">
            No snapshot was saved. This is the current text.
          </p>
        )}
        <div className="flex flex-wrap gap-4">
          {r.app_id && r.super_admin && (
            <Link prefetch={false} className="underline" href={"/dashboard/apps/" + r.app_id}>
              Review app · {r.app_title}
            </Link>
          )}
          {r.trade_id && r.super_admin && (
            <Link prefetch={false} className="underline" href={"/dashboard/swaps?q=" + r.trade_id}>
              Review related swap
            </Link>
          )}
        </div>
        {r.related && (
          <section className="space-y-3 border-t pt-4">
            <h2 className="font-semibold">
              {r.related.total} open reports · {r.related.people} distinct reporters
            </h2>
            <p className="text-sm text-muted-foreground">
              Review each reason before applying a shared decision. Open a report to inspect its evidence.
            </p>
            <ul className="divide-y rounded-lg border">
              {r.related.items.map((item) => (
                <li key={item.id} className="space-y-1 p-3 text-sm wrap-anywhere">
                  <div className="flex flex-wrap justify-between gap-2">
                    <strong>{reasons[item.category]} · {item.name}</strong>
                    {item.id === id ? <span>Current report</span> : (
                      <Link prefetch={false} className="underline"
                        href={"/dashboard/reports/" + item.id + "?" + back + "&memberPage=" + memberPage}>
                        Open report
                      </Link>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{time(item.time)}</p>
                  {item.explanation && <p className="whitespace-pre-wrap">{item.explanation}</p>}
                </li>
              ))}
            </ul>
            <nav className="flex gap-4 text-sm underline" aria-label="Related reports">
              {memberPage > 1 && <Link prefetch={false} href={"?" + back + "&memberPage=" + (memberPage - 1)}>Previous reports</Link>}
              {memberPage * 20 < r.related.total && <Link prefetch={false} href={"?" + back + "&memberPage=" + (memberPage + 1)}>More reports</Link>}
            </nav>
          </section>
        )}
        {r.resolved ? (
          <div className="space-y-2 border-t pt-4">
            <h2 className="font-semibold">Review decision · {decision(r.resolution)}</h2>
            <p className="whitespace-pre-wrap">{r.note || "No review note available."}</p>
            <p className="text-xs text-muted-foreground">
              {r.reviewer || "Reviewer unavailable"}
              {r.reviewed_at && " · " + time(r.reviewed_at)}
            </p>
          </div>
        ) : (
          <ReviewControls
            key={id + (r.related?.version ?? "")}
            group={r.related}
            reportId={id}
            back={back}
            canHide={r.can_hide}
            limited={Boolean(r.limited_until)}
            canSuspend={r.can_suspend}
            listing={r.kind === "app"}
          />
        )}
      </section>
    </>
  )
}
