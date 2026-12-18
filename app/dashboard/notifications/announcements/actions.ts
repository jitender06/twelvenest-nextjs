"use server"
import { z } from "zod"
import { revalidatePath } from "next/cache"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"
import { draft, preview, members, type Draft } from "./model"

export async function searchMembers(query: string) {
  await requireAdmin()
  if (typeof query !== "string" || query.trim().length < 2 || query.length > 254) return []
  const db = await createClient()
  const { data, error } = await db.rpc("admin_campaign_members", { p_query: query.trim() })
  const result = members.safeParse(data)
  return error || !result.success ? null : result.data
}

export async function campaign(
  input: Draft,
  signature: string | null,
  schedule?: { at: string; zone: string; revision: number },
) {
  await requireAdmin()
  const parsed = draft.safeParse(input)
  if (
    !parsed.success ||
    !(signature === null || z.string().length(64).safeParse(signature).success)
  )
    return { status: "invalid" as const }
  const d = parsed.data
  if (d.audience === "individual" && !d.email) return { status: "invalid" as const }
  const db = await createClient()
  const args = {
    p_id: d.id,
    p_title: d.title,
    p_body: d.body,
    p_audience: d.audience,
    p_email: d.audience === "individual" ? d.email : "",
    p_destination: d.destination,
    p_push: d.push,
    p_confirm: signature,
  }
  if (
    schedule !== undefined &&
    !z
      .object({
        at: z.string().datetime(),
        zone: z.string().min(1).max(100),
        revision: z.number().int().nonnegative(),
      })
      .safeParse(schedule).success
  )
    return { status: "invalid" as const }
  const { data, error } = schedule
    ? await db.rpc("admin_schedule_campaign", {
        ...args,
        p_at: schedule.at,
        p_zone: schedule.zone,
        p_revision: schedule.revision,
      })
    : await db.rpc("admin_campaign", args)
  const result = z
    .union([
      preview,
      z.object({
        status: z.enum(["queued", "empty", "duplicate", "scheduled", "stale", "invalid"]),
      }),
    ])
    .safeParse(data)
  if (error || !result.success) return { status: "unknown" as const }
  if (["queued", "scheduled", "stale", "duplicate"].includes(result.data.status))
    revalidatePath("/dashboard/notifications/announcements")
  return result.data
}

export async function cancelCampaign(id: string, revision: number) {
  await requireAdmin()
  if (
    !z.string().uuid().safeParse(id).success ||
    !z.number().int().positive().safeParse(revision).success
  )
    return false
  const db = await createClient()
  const { data, error } = await db.rpc("admin_cancel_campaign", { p_id: id, p_revision: revision })
  if (error) throw new Error("Cancellation unavailable")
  revalidatePath("/dashboard/notifications/announcements")
  return data === true
}
