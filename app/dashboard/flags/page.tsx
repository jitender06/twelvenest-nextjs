import Link from "next/link"
import { z } from "zod"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"
import { Unavailable } from "../metrics"
import { Pager, pageNumber, param, type Query } from "../users/shared"
import { time } from "../reports/shared"
import { FlagDecision } from "./decision"

const rows = z.array(
  z.object({
    member: z.string().uuid(),
    name: z.string(),
    version: z.string(),
    reporters: z.number(),
    duplicates: z.number(),
    quotas: z.number(),
    latest: z.string(),
    limited_until: z.string().nullable(),
  }),
)
const notices: Record<string, string> = {
  saved: "Decision recorded. Individual reports remain in Moderation.",
  changed: "Activity changed. Review the updated counts before trying again.",
  failed: "Could not record this decision. Refresh and check the account status.",
}

export default async function FlaggedUsers({ searchParams }: { searchParams: Promise<Query> }) {
  await requireAdmin()
  const query = await searchParams
  const page = pageNumber(query.page)
  const notice = param(query.notice)
  const supabase = await createClient()
  const { data, error } = await supabase.rpc("admin_flagged_users", { p_page: page })
  const result = rows.safeParse(data)
  if (error || !result.success) return <Unavailable title="Flagged users" />
  return (
    <>
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Flagged users</h1>
        <p className="max-w-3xl text-sm text-muted-foreground">
          Accounts appear after five distinct reporters, five duplicate attempts or five rate limit
          rejections in 24 hours. Only activity since the last flag review counts. No penalties
          apply automatically.
        </p>
      </header>
      {Object.hasOwn(notices, notice) && (
        <p role="status" className="rounded-lg border p-3 text-sm">
          {notices[notice]}
        </p>
      )}
      {!result.data.length && (
        <p className="rounded-xl border p-6 text-sm">
          {page === 1 ? "No accounts currently need review." : "No more flagged accounts."}
        </p>
      )}
      {result.data.slice(0, 20).map((r) => (
        <article
          key={r.member + r.version}
          className="space-y-4 rounded-xl border bg-card p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="break-words text-lg font-semibold">{r.name}</h2>
              <p className="text-xs text-muted-foreground">Latest signal · {time(r.latest)}</p>
              {r.limited_until && (
                <p className="text-sm">Posting restricted until {time(r.limited_until)}</p>
              )}
            </div>
            <div className="flex flex-wrap gap-4 text-sm underline underline-offset-4">
              <Link prefetch={false} href={"/dashboard/users/" + r.member + "?section=received"}>
                Received reports
              </Link>
              <Link prefetch={false} href={"/dashboard/users/" + r.member + "?section=history"}>
                Moderation history
              </Link>
            </div>
          </div>
          <dl className="grid gap-2 sm:grid-cols-3">
            {(
              [
                ["Distinct reporters", r.reporters],
                ["Duplicate attempts", r.duplicates],
                ["Rate limit rejections", r.quotas],
              ] as const
            ).map(([label, count]) => (
              <div
                key={label}
                className={
                  "flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm " +
                  (count >= 5
                    ? "bg-amber-500/10 font-medium text-amber-800 dark:text-amber-300"
                    : "bg-muted")
                }
              >
                <dt>{label}</dt>
                <dd className="font-semibold tabular-nums">
                  {count}
                  {count === 50 && label !== "Distinct reporters" ? "+" : ""}
                </dd>
              </div>
            ))}
          </dl>
          <FlagDecision
            member={r.member}
            version={r.version}
            limited={!!r.limited_until}
            name={r.name}
          />
        </article>
      ))}
      <Pager page={page} more={result.data.length > 20} filters={{}} />
    </>
  )
}
