"use server"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"

export async function changeAccess(_previous: string, form: FormData) {
  await requireAdmin()
  const request = z
    .object({
      id: z.string().uuid(),
      operation: z.enum(["suspend", "restore"]),
      reason: z.string().trim().min(1).max(1000),
      confirm: z.literal("on"),
    })
    .safeParse(Object.fromEntries(form))
  if (!request.success) return "Enter a reason and confirm your choice."
  const { id, operation, reason } = request.data
  const db = await createClient()
  const { error } = await db.rpc("admin_set_suspension", {
    p_user: id,
    p_suspend: operation === "suspend",
    p_reason: reason,
  })
  if (error) return "Could not change access. Refresh to check the latest account status."
  revalidatePath("/dashboard/users")
  revalidatePath("/dashboard/users/" + id)
  redirect("/dashboard/users/" + id + "?section=history")
}
