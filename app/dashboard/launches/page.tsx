import Link from "next/link"
import { z } from "zod"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"
import { Unavailable } from "../metrics"
import { Pager, pageNumber, param, type Query } from "../users/shared"
import { time } from "../reports/shared"
import { reviewLaunch } from "./actions"

const states = ["pending", "published", "hidden"] as const
const schema = z.object({
  counts: z.record(z.string(), z.number()).nullable(),
  items: z.array(
    z.object({
      app: z.string().uuid(),
      revision: z.string().uuid(),
      title: z.string(),
      package: z.string(),
      display_name: z.string(),
      available: z.boolean(),
      submitted_at: z.string().nullable(),
      checked_by: z.string().nullable(),
    }),
  ),
})
export default async function Launches({ searchParams }: { searchParams: Promise<Query> }) {
  await requireAdmin()
  const query = await searchParams
  const state = states.find((s) => s === param(query.state)) ?? "pending"
  const page = pageNumber(query.page)
  const db = await createClient()
  const { data, error } = await db.rpc("admin_showcases", { p_state: state, p_page: page })
  const result = schema.safeParse(data)
  if (error || !result.success) return <Unavailable title="Launch showcase" />
  const notice = param(query.notice)
  return (
    <>
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Launch showcase</h1>
        <p className="text-sm text-muted-foreground">
          Check that the app is publicly available on Google Play before approving. Decisions here
          affect the showcase only. Approval also marks the app live.
        </p>
      </header>
      <nav className="grid grid-cols-3 gap-2" aria-label="Showcase status">
        {states.map((s) => (
          <Link
            key={s}
            href={"/dashboard/launches?state=" + s}
            aria-current={state === s ? "page" : undefined}
            className={
              "rounded-xl border p-3 " +
              (state === s ? "border-primary bg-muted" : "hover:bg-muted/50")
            }
          >
            <span className="text-sm capitalize">{s}</span>
            <span className="block text-2xl font-semibold tabular-nums">
              {result.data.counts?.[s] ?? 0}
            </span>
          </Link>
        ))}
      </nav>
      {notice && (
        <p role="status" className="rounded-lg border p-3 text-sm">
          {notice === "saved"
            ? "Showcase updated."
            : "This submission changed or is unavailable. Check the listing and try again."}
        </p>
      )}
      {!result.data.items.length && (
        <p className="rounded-xl border p-6 text-sm">No {state} launches on this page.</p>
      )}
      {result.data.items.slice(0, 20).map((item) => (
        <article
          key={item.app}
          className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4"
        >
          <div className="min-w-0 space-y-1 break-words">
            <Link href={"/dashboard/apps/" + item.app} className="font-semibold hover:underline">
              {item.title}
            </Link>
            <p className="text-sm">
              {item.display_name} ·{" "}
              {item.submitted_at ? time(item.submitted_at) : "Consent withdrawn"}
            </p>
            <p className="text-xs text-muted-foreground">
              {item.checked_by === "play"
                ? "Public listing detected"
                : item.checked_by === "admin"
                  ? "Reviewed by admin"
                  : "Manual review"}
              {!item.available ? " · Listing unavailable" : ""}
            </p>
            <a
              href={
                "https://play.google.com/store/apps/details?id=" + encodeURIComponent(item.package)
              }
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm underline underline-offset-4"
            >
              Google Play · {item.package}
            </a>
          </div>
          <form action={reviewLaunch} className="flex flex-wrap gap-2">
            <input type="hidden" name="app" value={item.app} />
            <input type="hidden" name="revision" value={item.revision} />
            <input type="hidden" name="state" value={state} />
            {state === "pending" && (
              <button name="action" value="decline" className="rounded-lg border px-4 py-2 text-sm">
                Decline
              </button>
            )}
            <button
              name="action"
              value={state === "pending" ? "approve" : state === "hidden" ? "restore" : "hide"}
              disabled={!item.available && state !== "published"}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-40"
            >
              {state === "pending"
                ? "Approve"
                : state === "published"
                  ? "Hide"
                  : item.submitted_at
                    ? "Restore"
                    : "Lift restriction"}
            </button>
          </form>
        </article>
      ))}
      <Pager page={page} more={result.data.items.length > 20} filters={{ state }} />
    </>
  )
}
