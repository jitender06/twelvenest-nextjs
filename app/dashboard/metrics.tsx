import "server-only"
import { z } from "zod"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { ArrowUpRight, RefreshCw } from "lucide-react"

type Panel = "overview" | "storage" | "health"

export async function loadPanel<T>(panel: Panel, schema: z.ZodType<T>) {
  await requireAdmin()
  const supabase = await createClient()
  const { data, error } = await supabase.rpc("admin_metrics", { p_panel: panel })
  const parsed = schema.safeParse(data)
  return !error && parsed.success ? parsed.data : null
}

export function dateTime(timestamp: string) {
  return (
    new Date(timestamp).toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC",
    }) + " UTC"
  )
}

export function Heading({
  title,
  sampled,
  minutes,
}: {
  title: string
  sampled: string
  minutes: number
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Updated {dateTime(sampled)} · Cached for {minutes} min
        </p>
      </div>
      <form method="get">
        <button className="inline-flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-sm font-medium hover:bg-muted">
          <RefreshCw size={15} /> Reload
        </button>
      </form>
    </div>
  )
}

export function Unavailable({ title }: { title: string }) {
  return (
    <section role="alert" className="space-y-3 rounded-xl border p-6">
      <h1 className="font-semibold">{title} unavailable</h1>
      <p className="text-sm text-muted-foreground">
        We couldn’t load this summary. Try again shortly.
      </p>
      <form method="get">
        <button className="text-sm font-medium underline">Try again</button>
      </form>
    </section>
  )
}

export function Metric({
  label,
  value,
  href,
  warn,
}: {
  label: string
  value: number
  href?: string
  warn?: boolean
}) {
  const body = (
    <>
      <div className="flex items-center justify-between gap-1 text-sm text-muted-foreground">
        {label}
        {href && <ArrowUpRight size={16} />}
      </div>
      <div className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">
        {value.toLocaleString("en-US")}
      </div>
      {warn && value > 0 && (
        <p className="mt-1 text-xs font-medium text-amber-700 dark:text-amber-300">
          Needs attention
        </p>
      )}
    </>
  )
  const style = "rounded-xl border bg-card p-4 shadow-sm md:p-5"
  return href ? (
    <Link prefetch={false} href={href} className={style + " hover:border-blue-500"}>
      {body}
    </Link>
  ) : (
    <div className={style}>{body}</div>
  )
}
