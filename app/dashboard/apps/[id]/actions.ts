"use server"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"
export async function moderateListing(_previous: string, form: FormData) {
  await requireAdmin()
  const request = z
    .object({
      id: z.string().uuid(),
      operation: z.enum(["hide", "restore"]),
      reason: z.string().trim().min(1).max(1000),
      confirm: z.literal("on"),
    })
    .safeParse(Object.fromEntries(form))
  if (!request.success) return "Enter a reason and confirm the change."
  const { id, operation, reason } = request.data
  const db = await createClient()
  const { error } = await db.rpc("restrict_listing", {
    p_app: id,
    p_restrict: operation === "hide",
    p_reason: reason,
  })
  if (error) return "Listing change failed. Refresh to check the current status."
  revalidatePath("/dashboard/apps")
  revalidatePath("/dashboard/apps/" + id)
  redirect("/dashboard/apps/" + id + "?section=history")
}
