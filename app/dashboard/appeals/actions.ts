"use server"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"

export async function reviewAppeal(_state: string, form: FormData) {
  await requireAdmin()
  const parsed = z
    .object({
      id: z.string().uuid(),
      decision: z.enum(["approve", "reject"]),
      note: z.string().trim().min(1).max(1000),
      confirm: z.literal("on"),
    })
    .safeParse(Object.fromEntries(form))
  if (!parsed.success) return "Add a review note and confirm your decision."
  const { id, decision, note } = parsed.data
  const db = await createClient()
  const { error } = await db.rpc("review_appeal", {
    p_id: id,
    p_approve: decision === "approve",
    p_note: note,
  })
  if (error)
    return "Unable to complete this review. Refresh to check whether it was already decided."
  revalidatePath("/dashboard/appeals")
  revalidatePath("/dashboard/users/[id]", "page")
  revalidatePath("/dashboard/reports/[id]", "page")
  revalidatePath("/dashboard/apps/[id]", "page")
  redirect(
    "/dashboard/appeals?status=" + (decision === "approve" ? "approved" : "rejected") + "&id=" + id,
  )
}
