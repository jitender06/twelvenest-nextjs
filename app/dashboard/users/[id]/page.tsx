import Link from "next/link"
import { notFound } from "next/navigation"
import { z } from "zod"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"
import { Unavailable } from "../../metrics"
import { date, member, Pager, pageNumber, Status, type Query } from "../shared"
import { Controls } from "./controls"

const profile = member.extend({ email: z.string().nullable(), staff: z.boolean() })
const app = z.object({
  id: z.string(),
  title: z.string(),
  package: z.string(),
  recruiting: z.boolean(),
  listed: z.boolean(),
  archived: z.boolean(),
  testers: z.number(),
  target_testers: z.number(),
})
const swap = z.object({
  id: z.string(),
  own: z.string(),
  partner: z.string(),
  partner_app: z.string(),
  sent: z.boolean(),
  status: z.string(),
  started_at: z.string().nullable(),
  created_at: z.string(),
  days: z.array(z.string()),
})
const audit = z.object({
  id: z.number(),
  time: z.string(),
  actor: z.string().nullable(),
  action: z.string(),
  reason: z.string().nullable(),
})
const tabs = { apps: "Apps", swaps: "Swaps & testing", history: "Action history" }
export default async function UserDetail({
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
  const section = z.enum(["apps", "swaps", "history"]).catch("apps").parse(query.section)
  const page = pageNumber(query.page)
  const db = await createClient()
  const { data, error } = await db.rpc("admin_user_detail", {
    p_user: id,
    p_section: section,
    p_page: page,
  })
  if (!error && data === null) notFound()
  const parsed = z
    .object({ profile, items: z.array({ apps: app, swaps: swap, history: audit }[section]) })
    .safeParse(data)
  if (error || !parsed.success) return <Unavailable title="User details" />
  const { profile: m, items } = parsed.data
  return (
    <>
      <Link
        href="/dashboard/users"
        prefetch={false}
        className="w-fit text-sm text-muted-foreground hover:underline"
      >
        ← All users
      </Link>
      <section className="space-y-4 rounded-xl border bg-card p-5">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold wrap-anywhere">{m.name}</h1>
          <Status suspended={m.suspended} />
          {m.staff && <span className="text-sm">Protected staff account</span>}
        </div>
        <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries({
            Email: m.email,
            "User ID": m.id,
            Country: m.country,
            Joined: date(m.joined),
            "Last sign-in": date(m.seen),
            Karma: m.karma,
          }).map(([key, value]) => (
            <div key={key}>
              <dt className="text-xs text-muted-foreground">{key}</dt>
              <dd className="mt-1 select-all wrap-anywhere">{value ?? "—"}</dd>
            </div>
          ))}
        </dl>
      </section>
      {!m.staff && (
        <Controls key={id + String(m.suspended)} id={id} name={m.name} suspended={m.suspended} />
      )}
      <nav className="flex gap-4 border-b text-sm">
        {Object.entries(tabs).map(([key, title]) => (
          <Link
            key={key}
            prefetch={false}
            aria-current={key === section ? "page" : undefined}
            className={
              "py-3 " +
              (section === key
                ? "border-b-2 border-primary font-semibold"
                : "text-muted-foreground")
            }
            href={"?section=" + key}
          >
            {title}
          </Link>
        ))}
      </nav>
      <div className="divide-y rounded-xl border bg-card text-sm wrap-anywhere">
        {!items.length && <p className="p-6 text-muted-foreground">No records on this page.</p>}
        {items.slice(0, 20).map((row) =>
          "title" in row ? (
            <article key={row.id} className="flex flex-wrap justify-between gap-3 p-4">
              <div>
                <h2 className="font-semibold">
                  <Link prefetch={false} href={"/dashboard/apps/" + row.id} className="hover:underline">
                    {row.title}
                  </Link>
                </h2>
                <p className="text-muted-foreground">{row.package}</p>
              </div>
              <div>
                <p>
                  {row.archived
                    ? "Archived"
                    : (row.listed ? "Listed" : "Hidden") +
                      " · " +
                      (row.recruiting ? "Recruiting" : "Recruitment paused")}
                </p>
                <p className="text-muted-foreground">
                  {row.testers} active swap testers · Goal {row.target_testers}
                </p>
              </div>
            </article>
          ) : "days" in row ? (
            <article key={row.id} className="space-y-2 p-4">
              <h2 className="font-semibold">
                {row.own} ↔ {row.partner_app}
              </h2>
              <p className="text-muted-foreground">
                {row.partner} · {row.sent ? "Sent" : "Received"} · {row.status} ·{" "}
                {row.started_at ? "Started " : "Requested "}
                {date(row.started_at || row.created_at)}
              </p>
              {row.started_at && (
                <div className="flex flex-wrap items-center gap-2">
                  <span>{row.days.length} recorded days</span>
                  {row.days.map((day) => (
                    <span key={day} className="rounded-md bg-emerald-500/10 px-2 py-1 text-xs">
                      {date(day)}
                    </span>
                  ))}
                </div>
              )}
            </article>
          ) : (
            <article key={row.id} className="space-y-1 p-4">
              <h2 className="font-semibold capitalize">
                {row.action === "reinstate" ? "Restored" : row.action.replaceAll("_", " ")}
              </h2>
              <p>{row.reason}</p>
              <p className="text-xs text-muted-foreground">
                {row.actor || "Former administrator"} · {date(row.time)} · {row.time.slice(11, 16)}{" "}
                UTC
              </p>
            </article>
          ),
        )}
      </div>
      <Pager page={page} more={items.length > 20} filters={{ section }} />
    </>
  )
}
