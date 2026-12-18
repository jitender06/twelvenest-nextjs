import { RetryPush } from "./retry-push"
import Link from "next/link"
import { notFound } from "next/navigation"
import { z } from "zod"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"
import { Unavailable } from "../../metrics"
import { base, label, QueueBadge, timestamp } from "../shared"

const schema = base.extend({
  user: z.string().uuid(),
  trade: z.string().uuid().nullable(),
  app: z.string().uuid().nullable(),
  title: z.string().nullable(),
  push: z.boolean().nullable(),
  category: z.boolean().nullable(),
  muted: z.boolean(),
  devices: z.number(),
  retries: z.number(),
  jobs: z.array(
    z.object({
      key: z.string().uuid().nullable(),
      requested: z.string().nullable(),
      attempts: z.number(),
      next: z.string().nullable(),
    }),
  ),
})
function setting(value: boolean | null) {
  return value === null ? "Unknown" : value ? "On" : "Off"
}
export default async function Detail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin()
  const { id } = await params
  if (!z.string().uuid().safeParse(id).success) notFound()
  const db = await createClient()
  const { data, error } = await db.rpc("admin_notification_detail", { p_id: id })
  if (!error && !data) notFound()
  const parsed = schema.safeParse(data)
  if (error || !parsed.success) return <Unavailable title="Notification" />
  const n = parsed.data
  return (
    <>
      <Link className="text-sm underline" prefetch={false} href="/dashboard/notifications">
        ← All notifications
      </Link>
      <header>
        <h1 className="text-2xl font-semibold">{label(n.kind)}</h1>
        <p className="text-sm text-muted-foreground">
          {timestamp(n.created)} · {n.seen ? "Seen" : "Unseen"} in inbox
        </p>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="space-y-3 rounded-xl border bg-card p-5 text-sm">
          <h2 className="text-base font-semibold">Recipient</h2>
          <Link
            prefetch={false}
            className="block break-all underline"
            href={"/dashboard/users/" + n.user}
          >
            {n.name || "Developer"}
          </Link>
          {n.app && (
            <Link
              prefetch={false}
              className="block break-all underline"
              href={"/dashboard/apps/" + n.app}
            >
              {n.title || "Related app"}
            </Link>
          )}
          {n.trade && (
            <Link
              prefetch={false}
              className="block underline"
              href={"/dashboard/swaps?q=" + n.trade}
            >
              View related swap
            </Link>
          )}
          <p className="break-all text-xs text-muted-foreground">Notification ID · {id}</p>
        </section>
        <section className="space-y-3 rounded-xl border bg-card p-5 text-sm">
          <h2 className="text-base font-semibold">Current preferences</h2>
          <dl className="grid grid-cols-[1fr_auto] gap-2">
            <dt>Push notifications</dt>
            <dd>{setting(n.push)}</dd>
            <dt>This notification type</dt>
            <dd>{setting(n.category)}</dd>
            <dt>Registered devices with active leases</dt>
            <dd>{n.devices}</dd>
            {n.app && (
              <>
                <dt>App muted</dt>
                <dd>{n.muted ? "Yes" : "No"}</dd>
              </>
            )}
          </dl>
          <p className="text-xs text-muted-foreground">
            Settings may have changed since this notification was created.
          </p>
        </section>
      </div>
      <section className="space-y-3 rounded-xl border bg-card p-5 text-sm">
        <h2 className="text-base font-semibold">Push queue</h2>
        {n.retries > 0 && <p role="status">Manual retries requested · {n.retries}</p>}
        {!n.jobs.length && <p>No queued device jobs. Delivery status is unknown.</p>}
        {n.jobs.map((j, i) => (
          <div key={i} className="flex flex-wrap items-center gap-3 border-t pt-3">
            {j.requested ? (
              <span className="font-medium">
                {j.attempts === 7 ? "Manual retry queued" : "Manual retry claimed"} ·{" "}
                {timestamp(j.requested)}
              </span>
            ) : (
              <>
                <QueueBadge
                  value={j.attempts >= 8 ? "exhausted" : j.attempts ? "retry" : "pending"}
                />
                <span>{j.attempts} of 8 attempts claimed</span>
                {j.next && <span>Eligible from {timestamp(j.next)}</span>}
                {j.key && <RetryPush key={j.key} id={id} jobKey={j.key} />}
              </>
            )}
          </div>
        ))}
        <p className="text-xs text-muted-foreground">
          Retry is available once per device after eight confirmed temporary rejections and a
          five-minute wait. Seen notices, daily reminders, jobs with uncertain outcomes and notices
          over 24 hours old are excluded. Each row represents a device job. A claim can still be in
          progress. It does not confirm delivery.
        </p>
      </section>
    </>
  )
}
