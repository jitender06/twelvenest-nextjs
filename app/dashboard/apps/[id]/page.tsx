import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { z } from "zod"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"
import { Unavailable } from "../../metrics"
import { date, Pager, pageNumber, type Query } from "../../users/shared"
import { Badge, Icon, listing, media } from "../shared"
import { Controls, CopyPackage } from "./controls"

const tabs = {
  details: "Details",
  testers: "Testers",
  swaps: "Swaps",
  reports: "Reports",
  history: "Action history",
}
const tags = z.array(z.string()).nullable()
const records = {
  details: z.object({
    summary: z.string(),
    description: z.string(),
    access_method: z.string(),
    opt_in_url: z.string(),
    group_url: z.string().nullable(),
    external_testers: z.number(),
    devices: tags,
    countries: tags,
    languages: tags,
    paid: z.boolean(),
    launched: z.boolean(),
    screenshots: z.array(z.string()),
  }),
  testers: z.object({
    tester: z.string(),
    name: z.string(),
    trade: z.string().nullable(),
    joined: z.string().nullable(),
    days: z.array(z.string()),
  }),
  swaps: z.object({
    id: z.string(),
    partner: z.string(),
    title: z.string(),
    sent: z.boolean(),
    status: z.string(),
    created_at: z.string(),
    started_at: z.string().nullable(),
    days: z.number(),
  }),
  reports: z.object({
    id: z.string(),
    reason: z.string(),
    content_snapshot: z.string().nullable(),
    resolution: z.string().nullable(),
    created_at: z.string(),
  }),
  history: z.object({
    id: z.number(),
    time: z.string(),
    reason: z.string().nullable(),
    actor: z.string().nullable(),
    action: z.string(),
  }),
}
const info = listing.extend({
  email: z.string().nullable(),
  reason: z.string().nullable(),
  preferred_listed: z.boolean(),
  preferred_recruiting: z.boolean(),
})
function safeLink(value: string, host: string) {
  try {
    const url = new URL(value)
    return url.protocol === "https:" && url.hostname === host ? url.href : null
  } catch {
    return null
  }
}
export default async function AppPage({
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
  const section = z
    .enum(["details", "testers", "swaps", "reports", "history"])
    .catch("details")
    .parse(query.section)
  const page = section === "details" ? 1 : pageNumber(query.page)
  const db = await createClient()
  const { data, error } = await db.rpc("admin_app_detail", {
    p_app: id,
    p_section: section,
    p_page: page,
  })
  if (!error && data === null) notFound()
  const parsed = z.object({ app: info, items: z.array(records[section]) }).safeParse(data)
  if (error || !parsed.success) return <Unavailable title="App details" />
  const { app: a, items } = parsed.data
  const images = await media(db, [
    a.icon,
    ...items.flatMap((r) => ("screenshots" in r ? r.screenshots : [])),
  ])
  return (
    <>
      <Link
        href="/dashboard/apps"
        prefetch={false}
        className="w-fit text-sm text-muted-foreground hover:underline"
      >
        ← All apps
      </Link>
      <header className="space-y-4 rounded-xl border bg-card p-5 wrap-anywhere">
        <div className="flex flex-wrap items-center gap-3">
          <Icon src={images.get(a.icon ?? "")} title={a.title} />
          <h1 className="text-2xl font-semibold">{a.title}</h1>
          <Badge app={a} />
        </div>
        <div className="flex flex-wrap gap-3">
          <code className="select-all text-sm">{a.package}</code>
          <CopyPackage value={a.package} />
        </div>
        <div className="text-sm">
          {a.deleting ? (
            "Account pending deletion"
          ) : (
            <Link
              href={"/dashboard/users/" + a.owner}
              prefetch={false}
              className="font-medium underline"
            >
              {a.country} {a.developer}
            </Link>
          )}{" "}
          · {a.email} · Added {date(a.created_at)}
        </div>
        {a.reason && (
          <p className="rounded-lg bg-muted p-3 text-sm">Restriction reason — {a.reason}</p>
        )}
      </header>
      {!a.deleting && (
        <Controls key={id + String(a.restricted)} id={id} restricted={a.restricted} />
      )}
      <nav className="flex gap-5 overflow-x-auto border-b text-sm">
        {Object.entries(tabs).map(([key, title]) => (
          <Link
            key={key}
            prefetch={false}
            aria-current={key === section ? "page" : undefined}
            className={
              "shrink-0 py-3 " +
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
      <section className="divide-y rounded-xl border bg-card text-sm wrap-anywhere">
        {!items.length && <p className="p-6 text-muted-foreground">No records on this page.</p>}
        {items.slice(0, 20).map((r) =>
          "screenshots" in r ? (
            <article key="details" className="space-y-5 p-5">
              {r.summary && <p className="font-medium">{r.summary}</p>}
              {r.description && (
                <p className="whitespace-pre-wrap text-muted-foreground">{r.description}</p>
              )}
              <dl className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {Object.entries({
                  Category: a.category,
                  "Tester goal": a.target_testers,
                  "Outside testers (reported)": r.external_testers,
                  "Developer listing": a.preferred_listed ? "Listed" : "Hidden",
                  "Recruiting preference": a.preferred_recruiting ? "On" : "Off",
                  Access: r.access_method,
                  Price: r.paid ? "Paid" : "Free",
                  "Launch reported": r.launched ? "Yes" : "No",
                  Countries: r.countries?.join(", "),
                  Devices: r.devices?.join(", "),
                  Languages: r.languages?.join(", "),
                }).map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd>{value === 0 ? 0 : value || "—"}</dd>
                  </div>
                ))}
              </dl>
              <div className="flex flex-wrap gap-4">
                {Object.entries({
                  "Play Store":
                    "https://play.google.com/store/apps/details?id=" +
                    encodeURIComponent(a.package),
                  "Testing opt-in": safeLink(r.opt_in_url, "play.google.com"),
                  "Google Group": r.group_url && safeLink(r.group_url, "groups.google.com"),
                }).map(
                  ([label, url]) =>
                    url && (
                      <a
                        key={label}
                        className="underline"
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {label} ↗
                      </a>
                    ),
                )}
              </div>
              {!!r.screenshots.length && (
                <div className="flex gap-3 overflow-x-auto">
                  {r.screenshots.map((path, i) => {
                    const url = images.get(path)
                    return url ? (
                      <a
                        key={path}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="shrink-0"
                      >
                        <Image
                          unoptimized
                          src={url}
                          alt={"Screenshot " + (i + 1)}
                          width={180}
                          height={320}
                          className="h-64 rounded-lg border object-contain"
                        />
                      </a>
                    ) : (
                      <p key={path}>Screenshot unavailable</p>
                    )
                  })}
                </div>
              )}
            </article>
          ) : "tester" in r ? (
            <article key={r.tester} className="space-y-2 p-4">
              <Link
                prefetch={false}
                className="font-semibold underline"
                href={"/dashboard/users/" + r.tester}
              >
                {r.name}
              </Link>
              <p>
                Started {date(r.joined)} ·{" "}
                {r.days.length} recorded {r.trade ? "swap" : "party"} days
              </p>
              <div className="flex flex-wrap gap-1">
                {r.days.map((day) => (
                  <span key={day} className="rounded bg-emerald-500/10 px-2 py-1 text-xs">
                    {date(day)}
                  </span>
                ))}
              </div>
            </article>
          ) : "partner" in r ? (
            <article key={r.id} className="p-4">
              <h2 className="font-semibold">
                {r.title} · {r.partner}
              </h2>
              <p>
                {r.sent ? "Sent" : "Received"} · {r.status} · {date(r.started_at || r.created_at)}{" "}
                {r.started_at && " · " + r.days + " tester days"}
              </p>
            </article>
          ) : "resolution" in r ? (
            <article key={r.id} className="space-y-2 p-4">
              <h2 className="font-semibold">
                {r.reason} · {r.resolution ?? "Open"} · {date(r.created_at)}
              </h2>
              <p className="whitespace-pre-wrap">{r.content_snapshot}</p>
              <Link
                className="underline"
                prefetch={false}
                href={"/dashboard/reports" + (r.resolution ? "?resolved=true" : "")}
              >
                View moderation queue
              </Link>
            </article>
          ) : (
            <article key={r.id} className="space-y-1 p-4">
              <h2 className="font-semibold capitalize">{r.action.replaceAll("_", " ")}</h2>
              <p>{r.reason}</p>
              <p className="text-xs text-muted-foreground">
                {r.actor || "Former administrator"} · {date(r.time)} · {r.time.slice(11, 16)} UTC
              </p>
            </article>
          ),
        )}
      </section>
      <Pager page={page} more={items.length > 20} filters={{ section }} />
    </>
  )
}
