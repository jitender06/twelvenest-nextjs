import Link from "next/link"
import { z } from "zod"

export const member = z.object({
  id: z.string().uuid(),
  name: z.string(),
  country: z.string().nullable(),
  joined: z.string(),
  seen: z.string().nullable(),
  suspended: z.boolean(),
  karma: z.number(),
})
export type Query = Record<string, string | string[] | undefined>
export function param(value: Query[string]) {
  return typeof value === "string" ? value.trim() : ""
}
export function pageNumber(value: Query[string]) {
  return z.coerce.number().int().min(1).max(100000).catch(1).parse(value)
}
export function date(value: string | null) {
  return value
    ? new Date(value).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : "—"
}
export function Status({ suspended }: { suspended: boolean }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${suspended ? "bg-red-500/10 text-red-700 dark:text-red-300" : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"}`}
    >
      {suspended ? "Suspended" : "Active"}
    </span>
  )
}
export function Pager({
  page,
  more,
  filters,
}: {
  page: number
  more: boolean
  filters: Record<string, string>
}) {
  if (!more && page === 1) return null
  const link = (n: number, label: string) => (
    <Link
      prefetch={false}
      className="rounded-lg border px-3 py-2 hover:bg-muted"
      href={"?" + new URLSearchParams({ ...filters, page: String(n) })}
    >
      {label}
    </Link>
  )
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between text-sm">
      <div>{page > 1 && link(page - 1, "Previous")}</div>Page {page}
      <div>{more && link(page + 1, "Next")}</div>
    </nav>
  )
}
