import "server-only"

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export const ADMIN_EMAIL = "twelvenest12@gmail.com"

export async function getSignedInAdmin() {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getUser()
  const user = data.user

  if (error || !user) {
    return { status: "signed-out" as const }
  }

  if (user.email?.toLowerCase() !== ADMIN_EMAIL) {
    return { status: "not-allowed" as const }
  }

  return { status: "allowed" as const, supabase, user }
}

export async function requireAdmin() {
  const admin = await getSignedInAdmin()

  if (admin.status === "signed-out") {
    redirect("/admin/login")
  }

  if (admin.status === "not-allowed") {
    redirect("/admin/not-authorized")
  }

  const { data: assurance, error: assuranceError } =
    await admin.supabase.auth.mfa.getAuthenticatorAssuranceLevel()

  if (assuranceError || assurance?.currentLevel !== "aal2") {
    redirect("/admin/mfa")
  }

  // The database checks the active staff role and AAL2 before returning anything.
  // The returned report row is deliberately not used or sent to the client here.
  const { error: roleError } = await admin.supabase.rpc("moderation_reports", {
    p_resolved: false,
    p_limit: 1,
    p_offset: 0,
  })

  if (roleError) {
    redirect("/admin/not-authorized")
  }

  return admin.user
}
