import Link from "next/link"
import { z } from "zod"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"
import { Metric, Unavailable } from "../metrics"
import { Pager, pageNumber, param, type Query } from "../users/shared"
import { time } from "../reports/shared"
import { Review } from "./review"

const kinds = {
  suspension: "Account suspension",
  listing: "Listing hidden",
  message: "Content removed",
  reply: "Reply removed",
  guide_comment: "Guide comment removed",
  limit: "Posting restriction",
}
const status = z.enum(["pending", "approved", "rejected"])
const optional = z.string().nullable()
const result = z.object({
  stats: z
    .object({
      pending: z.number(),
      approved: z.number(),
      rejected: z.number(),
      overdue: z.number(),
    })
    .nullable(),
  items: z.array(
    z.object({
      id: z.string().uuid(),
      member: z.string().uuid(),
      name: z.string(),
      kind: z.enum(["suspension", "listing", "message", "reply", "guide_comment", "limit"]),
      status,
      submitted: z.string(),
      detail: z
        .object({
          issued: z.string(),
          expires: optional,
          report: optional,
          reason: optional,
          actor: optional,
          explanation: z.string(),
          reviewed: optional,
          reviewer: optional,
          note: optional,
          restored: z.boolean().nullable(),
          listing: optional,
          superseded: z.boolean(),
        })
        .nullable(),
    }),
  ),
})

export default async function Appeals({ searchParams }: { searchParams: Promise<Query> }) {
  await requireAdmin()
  const query = await searchParams
  const selected = status.catch("pending").parse(query.status)
  const page = pageNumber(query.page)
  const id = z.string().uuid().safeParse(param(query.id))
  const db = await createClient()
  const { data, error } = await db.rpc("admin_appeals", {
    p_status: selected,
    p_page: id.success ? 1 : page,
    p_id: id.success ? id.data : null,
  })
  const parsed = result.safeParse(data)
  if (error || !parsed.success) return <Unavailable title="Appeals" />
  const { stats, items } = parsed.data
  const back = "/dashboard/appeals?status=" + selected + "&page=" + page
  if (id.success) {
    const item = items[0],
      d = item?.detail
    if (!d) return <Unavailable title="Appeal" />
    return (
      <>
        <Link prefetch={false} className="text-sm underline" href={back}>
          ← Back to appeals
        </Link>
        <section className="space-y-4 rounded-xl border bg-card p-5 text-sm wrap-anywhere">
          <h1 className="text-xl font-semibold">
            {kinds[item.kind]} · {item.name}
          </h1>
          <p className="capitalize">
            {item.status} · Submitted {time(item.submitted)}
          </p>
          <div className="flex flex-wrap gap-4 underline">
            <Link prefetch={false} href={"/dashboard/users/" + item.member + "?section=history"}>
              User and moderation history
            </Link>
            {d.report && (
              <Link prefetch={false} href={"/dashboard/reports/" + d.report + "?resolved=true"}>
                Original report and evidence
              </Link>
            )}
            {d.listing && (
              <Link prefetch={false} href={"/dashboard/apps/" + d.listing}>
                View listing
              </Link>
            )}
          </div>
          <h2 className="font-semibold">Original decision</h2>
          <p>
            {d.actor || "Former administrator"} · {time(d.issued)}
          </p>
          <p className="whitespace-pre-wrap">{d.reason || "No note recorded"}</p>
          {d.expires && <p>Original restriction end · {time(d.expires)}</p>}
          {d.superseded && (
            <p className="rounded-lg bg-amber-500/10 p-3">
              A newer decision applies. Approval will leave that decision in place.
            </p>
          )}
          <h2 className="font-semibold">Appeal explanation</h2>
          <p className="whitespace-pre-wrap rounded-lg bg-muted p-4">{d.explanation}</p>
          {item.status === "pending" ? (
            <Review id={item.id} />
          ) : (
            <>
              <h2 className="font-semibold">Review · {d.reviewer || "Former administrator"}</h2>
              <p>
                {d.reviewed && time(d.reviewed)} ·{" "}
                {d.restored ? "Original action reversed" : "No change to access or content"}
              </p>
              <p className="whitespace-pre-wrap">{d.note}</p>
            </>
          )}
        </section>
      </>
    )
  }
  if (!stats) return <Unavailable title="Appeals" />
  return (
    <>
      <h1 className="text-2xl font-semibold">Appeals</h1>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label="Pending" value={stats.pending} />
        <Metric label="Approved" value={stats.approved} />
        <Metric label="Rejected" value={stats.rejected} />
        <Metric label="Pending over 24h" value={stats.overdue} warn={stats.overdue > 0} />
      </div>
      <nav className="flex flex-wrap gap-5 border-b text-sm">
        {status.options.map((key) => (
          <Link
            key={key}
            href={"?status=" + key}
            prefetch={false}
            aria-current={key === selected ? "page" : undefined}
            className={
              "py-3 capitalize " +
              (key === selected
                ? "border-b-2 border-primary font-semibold"
                : "text-muted-foreground")
            }
          >
            {key}
          </Link>
        ))}
      </nav>
      <section className="divide-y rounded-xl border bg-card text-sm">
        {items.slice(0, 20).map((item) => (
          <Link
            prefetch={false}
            key={item.id}
            href={back + "&id=" + item.id}
            className="grid gap-2 p-4 wrap-anywhere hover:bg-muted/50 sm:grid-cols-3"
          >
            <strong>{item.name}</strong>
            <span>{kinds[item.kind]}</span>
            <span>{time(item.submitted)}</span>
          </Link>
        ))}
        {!items.length && <p className="p-6 text-muted-foreground">No appeals on this page.</p>}
      </section>
      <Pager page={page} more={items.length > 20} filters={{ status: selected }} />
    </>
  )
}
