"use server"

import { z } from "zod"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function retryPush(id: string, key: string) {
  await requireAdmin()
  if (!z.string().uuid().safeParse(id).success || !z.string().uuid().safeParse(key).success)
    return "invalid"
  const db = await createClient()
  const { data, error } = await db.rpc("admin_retry_push", { p_id: id, p_key: key })
  if (error) return "unknown"
  revalidatePath("/dashboard/notifications/" + id)
  revalidatePath("/dashboard/notifications")
  return data === true ? "queued" : "ineligible"
}
