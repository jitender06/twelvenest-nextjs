import { redirect } from "next/navigation"
import { ADMIN_EMAIL } from "@/lib/admin/access"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code")
  if (!code) redirect("/admin/login?error=oauth")

  const supabase = await createClient()
  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)
  if (exchangeError) redirect("/admin/login?error=oauth")

  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) redirect("/admin/login?error=oauth")

  if (data.user.email?.toLowerCase() !== ADMIN_EMAIL) {
    await supabase.auth.signOut()
    redirect("/admin/login?error=not_allowed")
  }

  redirect("/admin/mfa")
}
