"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { requireAdmin } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"

const actions = new Set(["dismiss", "hide", "restrict", "warn", "limit_24h", "limit_7d"])

export async function reviewContentReport(formData: FormData) {
  await requireAdmin()

  const back = new URLSearchParams(String(formData.get("back") ?? "").slice(0, 1600))
  const destination = (notice: string) => {
    back.set("notice", notice)
    return "/dashboard/reports?" + back.toString()
  }
  const reportId = String(formData.get("reportId") ?? "")
  const action = String(formData.get("action") ?? "")
  const version = String(formData.get("groupVersion") ?? "")
  const reason = String(formData.get("reason") ?? "").trim()

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(reportId) ||
    (version !== "" && !/^[0-9a-f]{32}$/.test(version)) ||
    !actions.has(action) ||
    reason.length < 1 ||
    reason.length > 1000
  ) {
    redirect(destination("invalid"))
  }

  const supabase = await createClient()
  const args = {
    p_report: reportId,
    p_action: action,
    p_reason: reason,
  }
  const { error } = version
    ? await supabase.rpc("review_report_case", { ...args, p_version: version })
    : await supabase.rpc("review_content_report", args)

  if (error) {
    redirect(destination(error.code === "TN409" ? "changed" : "failed"))
  }

  revalidatePath("/dashboard/reports/" + reportId)
  revalidatePath("/dashboard/reports")
  if (version) revalidatePath("/dashboard/reports/[id]", "page")
  redirect(destination(version ? "grouped" : "reviewed"))
}
