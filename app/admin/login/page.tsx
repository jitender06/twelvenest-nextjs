import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { isSupabaseConfigured } from "@/lib/supabase/server"
import { AdminGoogleSignIn } from "./sign-in"

const errorMessages: Record<string, string> = {
  not_allowed: "This Google account is not allowed to access the admin dashboard.",
  oauth: "Google sign-in did not complete. Please try again.",
  config: "Admin sign-in needs Supabase public configuration before it can be used.",
}

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams
  const configured = isSupabaseConfigured()

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-5 py-14">
      <Card className="w-full max-w-md border-slate-200 shadow-xl shadow-slate-200/50">
        <CardHeader className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">TwelveNest admin</p>
          <CardTitle className="text-2xl">Sign in to review reports</CardTitle>
          <CardDescription>
            Admin access is limited to the designated Google account and requires an authenticator check.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && errorMessages[error] ? (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
              {errorMessages[error]}
            </p>
          ) : null}
          <AdminGoogleSignIn configured={configured} />
          {configured ? null : (
            <p className="text-sm text-muted-foreground">
              Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> to the app environment to enable sign-in.
            </p>
          )}
          <p className="text-xs leading-relaxed text-muted-foreground">
            Other Google accounts are rejected after authentication. Report data is protected again by Supabase staff-role and MFA checks.
          </p>
        </CardContent>
      </Card>
    </main>
  )
}
