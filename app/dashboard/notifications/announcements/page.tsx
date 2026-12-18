import { z } from "zod"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"
import { Unavailable } from "../../metrics"
import { Pager, pageNumber, type Query } from "../../users/shared"
import { timestamp } from "../shared"
import { NotificationTabs } from "../tabs"
import { audiences, destinations, draft } from "./model"
import { Composer } from "./composer"

const statuses = {
  scheduled: "Scheduled",
  processing: "Processing",
  completed: "Completed",
  cancelled: "Cancelled",
  failed: "Failed",
}
const status = z.enum(["scheduled", "processing", "completed", "cancelled", "failed"])
function display(at: string, zone: string | null) {
  return (
    new Date(at).toLocaleString("en-GB", {
      timeZone: zone || "UTC",
      dateStyle: "medium",
      timeStyle: "short",
    }) +
    " · " +
    (zone || "UTC")
  )
}
const history = z.array(
  draft.omit({ email: true }).extend({
    created_at: z.string(),
    scheduled_at: z.string().nullable(),
    scheduled_zone: z.string().nullable(),
    status,
    revision: z.number(),
    editable: z.boolean(),
    outcome: z.string().nullable(),
    recipient: z.string().nullable(),
    sender: z.string().nullable(),
    total: z.number(),
    waiting: z.number(),
    processed: z.number(),
    failed: z.number(),
    skipped: z.number(),
    seen: z.number(),
  }),
)
export default async function Announcements({ searchParams }: { searchParams: Promise<Query> }) {
  await requireAdmin()
  const params = await searchParams
  const page = pageNumber(params.page)
  const filter = z
    .union([status, z.literal("")])
    .catch("")
    .parse(params.status)
  const db = await createClient()
  const { data, error } = await db.rpc("admin_campaign_list", { p_page: page, p_status: filter })
  const result = history.safeParse(data)
  if (error || !result.success) return <Unavailable title="Announcements" />
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Notifications</h1>
      <NotificationTabs announcements />
      <Composer />
      <section className="space-y-3">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-semibold">Announcement history</h2>
          <form method="get" className="flex gap-2" key={filter}>
            <select
              aria-label="Announcement status"
              name="status"
              className="rounded-lg border bg-background px-3 text-sm"
              defaultValue={filter}
            >
              <option value="">All statuses</option>
              {status.options.map((k) => (
                <option key={k} value={k}>
                  {statuses[k]}
                </option>
              ))}
            </select>
            <button className="rounded-lg border px-3 py-2 text-sm">Apply / refresh</button>
          </form>
        </header>
        <p className="text-sm text-muted-foreground">
          Processed counts inbox entries. Push delivery is not confirmed. Check individual device
          jobs in History.
        </p>
        {!result.data.length && (
          <p className="rounded-xl border p-8 text-center text-sm">No announcements yet.</p>
        )}
        {result.data.slice(0, 20).map((c) => (
          <details key={c.id} className="rounded-xl border bg-card text-sm">
            <summary className="cursor-pointer p-4 wrap-anywhere">
              <span className="font-semibold">{c.title}</span>
              <span className="ml-2 rounded-full bg-muted px-2 py-1 text-xs">
                {statuses[c.status]}
              </span>
              <span className="mt-2 block text-muted-foreground">
                {c.scheduled_at
                  ? display(c.scheduled_at, c.scheduled_zone)
                  : timestamp(c.created_at)}{" "}
                · {c.recipient || audiences[c.audience]}
                {c.status !== "scheduled" && c.status !== "cancelled" && (
                  <>
                    {" "}
                    · {c.processed}/{c.total} processed · {c.seen} seen
                  </>
                )}
              </span>
            </summary>
            <div className="space-y-3 border-t p-4 wrap-anywhere">
              <p className="whitespace-pre-wrap">{c.body}</p>
              <p>
                {destinations[c.destination]} · {c.push ? "In-app + push" : "In-app only"}
              </p>
              {c.outcome && <p>{c.outcome}</p>}
              {c.status === "scheduled" ? (
                <p>
                  {c.editable
                    ? "Recipients will be selected at send time."
                    : "Due now. Waiting for processing."}
                </p>
              ) : (
                c.status !== "cancelled" && (
                  <p>
                    {c.waiting} waiting · {c.skipped} skipped · {c.failed} failed
                  </p>
                )
              )}
              {c.editable && c.scheduled_at && (
                <Composer
                  key={c.revision}
                  existing={{
                    draft: {
                      id: c.id,
                      email: c.recipient || "",
                      title: c.title,
                      body: c.body,
                      audience: c.audience,
                      destination: c.destination,
                      push: c.push,
                    },
                    revision: c.revision,
                    at: c.scheduled_at,
                  }}
                />
              )}
              <p className="text-xs text-muted-foreground">
                Created by {c.sender || "Former admin"} · {c.id}
              </p>
            </div>
          </details>
        ))}
        <Pager page={page} more={result.data.length > 20} filters={{ status: filter }} />
      </section>
    </>
  )
}
