"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"

const actions = new Set(["dismiss", "hide", "restrict"])

export async function reviewContentReport(formData: FormData) {
  await requireAdmin()

  const reportId = String(formData.get("reportId") ?? "")
  const action = String(formData.get("action") ?? "")
  const reason = String(formData.get("reason") ?? "").trim()

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(reportId) ||
    !actions.has(action) ||
    reason.length < 1 ||
    reason.length > 1000
  ) {
    redirect("/dashboard/reports?notice=invalid")
  }

  const supabase = await createClient()
  const { error } = await supabase.rpc("review_content_report", {
    p_report: reportId,
    p_action: action,
    p_reason: reason,
  })

  if (error) {
    redirect("/dashboard/reports?notice=failed")
  }

  revalidatePath("/dashboard/reports")
  redirect("/dashboard/reports?notice=reviewed")
}
