import { redirect } from "next/navigation"
import { Suspense } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getSignedInAdmin } from "@/lib/admin/access"
import { AdminMfa } from "./setup"

export default function AdminMfaPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-5 py-14">
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading account security…</p>}>
        <AdminMfaContent />
      </Suspense>
    </main>
  )
}

async function AdminMfaContent() {
  const admin = await getSignedInAdmin()
  if (admin.status === "signed-out") redirect("/admin/login")
  if (admin.status === "not-allowed") redirect("/admin/not-authorized")

  const { data: assurance, error: assuranceError } = await admin.supabase.auth.mfa.getAuthenticatorAssuranceLevel()
  if (assurance?.currentLevel === "aal2") redirect("/dashboard")
  if (assuranceError) {
    return (
      <Card className="w-full max-w-lg border-slate-200 shadow-xl shadow-slate-200/50">
        <CardHeader className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">Account security</p>
          <CardTitle className="text-2xl">Could not verify your session</CardTitle>
          <CardDescription>Refresh this page or sign in again to continue securely.</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  const { data: factors, error } = await admin.supabase.auth.mfa.listFactors()
  const verifiedTotp = factors?.totp.find((factor) => factor.status === "verified")
  const pendingTotp = factors?.all.find(
    (factor) => factor.factor_type === "totp" && factor.status === "unverified",
  )

  return (
    <Card className="w-full max-w-lg border-slate-200 shadow-xl shadow-slate-200/50">
      <CardHeader className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">Account security</p>
        <CardTitle className="text-2xl">{verifiedTotp ? "Verify your authenticator" : "Set up an authenticator"}</CardTitle>
        <CardDescription>
          {verifiedTotp
            ? "Enter the current six-digit code to finish signing in."
            : "Admin report access requires a time-based code from an authenticator app."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error ? (
          <p role="alert" className="text-sm text-red-700">Could not read MFA factors. Please sign in again.</p>
        ) : (
          <AdminMfa
            mode={verifiedTotp ? "challenge" : "enroll"}
            factorId={verifiedTotp?.id ?? null}
            pendingFactorId={pendingTotp?.id ?? null}
          />
        )}
      </CardContent>
    </Card>
  )
}
