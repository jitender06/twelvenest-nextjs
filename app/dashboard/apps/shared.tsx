import "server-only"
import Image from "next/image"
import { z } from "zod"
import type { createClient } from "@/lib/supabase/server"
export const listing = z.object({
  id: z.string().uuid(),
  owner: z.string().uuid(),
  title: z.string(),
  package: z.string(),
  created_at: z.string(),
  developer: z.string(),
  country: z.string().nullable(),
  category: z.string().nullable(),
  target_testers: z.number(),
  listed: z.boolean(),
  recruiting: z.boolean(),
  restricted: z.boolean(),
  archived: z.boolean(),
  suspended: z.boolean(),
  deleting: z.boolean(),
  icon: z.string().nullable(),
})
type Listing = z.infer<typeof listing>
export async function media(
  db: Awaited<ReturnType<typeof createClient>>,
  paths: (string | null)[],
) {
  const unique = [...new Set(paths.filter((p): p is string => !!p))]
  const result = new Map<string, string>()
  if (unique.length) {
    const { data } = await db.storage.from("app-images").createSignedUrls(unique, 1800)
    for (const file of data ?? [])
      if (file.path && file.signedUrl && !file.error) result.set(file.path, file.signedUrl)
  }
  return result
}
export function Icon({ src, title }: { src?: string; title: string }) {
  return src ? (
    <Image
      unoptimized
      src={src}
      width={44}
      height={44}
      alt=""
      className="size-11 shrink-0 rounded-xl border object-contain"
    />
  ) : (
    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-muted font-semibold">
      {title.slice(0, 1)}
    </span>
  )
}
export function Badge({ app: a }: { app: Listing }) {
  const label = a.restricted
    ? "Restricted"
    : a.archived
      ? "Archived"
      : a.deleting || a.suspended || !a.listed
        ? "Hidden"
        : a.recruiting
          ? "Recruiting"
          : "Listed"
  return (
    <span
      className={
        "inline-flex rounded-full px-2.5 py-1 text-xs font-medium " +
        (a.restricted
          ? "bg-red-500/10 text-red-700 dark:text-red-300"
          : label === "Recruiting"
            ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
            : "bg-muted")
      }
    >
      {label}
    </span>
  )
}
