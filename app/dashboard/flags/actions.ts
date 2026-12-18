"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"

const base = "/dashboard/flags"
export async function reviewFlag(form: FormData) {
  await requireAdmin()
  const input = z
    .object({
      member: z.string().uuid(),
      version: z.string().regex(/^[0-9a-f]{32}$/),
      action: z.enum(["dismiss", "warn", "limit_24h", "limit_7d", "suspend"]),
      reason: z.string().trim().min(1).max(1000),
    })
    .safeParse(Object.fromEntries(form))
  if (!input.success) redirect(base + "?notice=failed")
  const { member, version, action, reason } = input.data
  const supabase = await createClient()
  const { error } = await supabase.rpc("review_user_flag", {
    p_member: member,
    p_version: version,
    p_action: action,
    p_reason: reason,
  })
  if (error) redirect(base + "?notice=" + (error.code === "TN409" ? "changed" : "failed"))
  revalidatePath(base)
  revalidatePath("/dashboard/users/" + member)
  revalidatePath("/dashboard/users")
  redirect(base + "?notice=saved")
}
