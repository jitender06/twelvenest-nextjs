"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"

export async function reviewLaunch(form: FormData) {
  await requireAdmin()
  const input = z
    .object({
      app: z.string().uuid(),
      revision: z.string().uuid(),
      action: z.enum(["approve", "decline", "hide", "restore"]),
      state: z.enum(["published", "pending", "hidden"]),
    })
    .safeParse(Object.fromEntries(form))
  const base = "/dashboard/launches"
  if (!input.success) redirect(base + "?notice=error")
  const { app, revision, action, state } = input.data
  const db = await createClient()
  const { error } = await db.rpc("review_showcase", {
    p_app: app,
    p_revision: revision,
    p_action: action,
  })
  if (!error) {
    revalidatePath(base)
    revalidatePath("/dashboard/apps/" + app)
  }
  redirect(base + "?state=" + state + "&notice=" + (error ? "error" : "saved"))
}
