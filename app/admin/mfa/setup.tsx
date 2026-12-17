"use client"

import { useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { createClient } from "@/lib/supabase/client"

type Enrollment = { factorId: string; qrCode: string; secret: string }

export function AdminMfa({
  mode,
  factorId,
  pendingFactorId,
}: {
  mode: "enroll" | "challenge"
  factorId: string | null
  pendingFactorId: string | null
}) {
  const router = useRouter()
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null)
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function startEnrollment() {
    setBusy(true)
    setError("")

    try {
      const supabase = createClient()
      if (pendingFactorId) {
        const { error: removeError } = await supabase.auth.mfa.unenroll({ factorId: pendingFactorId })
        if (removeError) throw removeError
      }

      const { data, error: enrollError } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "TwelveNest admin authenticator",
      })
      if (enrollError) throw enrollError

      setEnrollment({
        factorId: data.id,
        // Supabase's SVG can end in a newline, which next/image rejects.
        qrCode: data.totp.qr_code.trimEnd(),
        secret: data.totp.secret,
      })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not start authenticator setup. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  async function verifyCode() {
    const activeFactorId = enrollment?.factorId ?? factorId
    if (!activeFactorId || !/^\d{6,8}$/.test(code.trim())) {
      setError("Enter the current code from your authenticator app.")
      return
    }

    setBusy(true)
    setError("")

    try {
      const supabase = createClient()
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({
        factorId: activeFactorId,
      })
      if (challengeError) throw challengeError

      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId: activeFactorId,
        challengeId: challenge.id,
        code: code.trim(),
      })
      if (verifyError) throw verifyError

      router.replace("/dashboard")
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "That code could not be verified. Check the code and try again.")
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      {mode === "enroll" && !enrollment ? (
        <div className="space-y-4">
          <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
            <li>Open an authenticator app on your phone.</li>
            <li>Start setup to show a QR code and backup text key.</li>
            <li>Scan the QR code, then enter the code shown by the app.</li>
          </ol>
          {pendingFactorId ? (
            <p className="text-sm text-amber-800" role="status">
              An unfinished setup was found. Restarting will replace only that unverified setup.
            </p>
          ) : null}
          <Button onClick={startEnrollment} disabled={busy} className="w-full">
            {busy ? "Preparing setup…" : pendingFactorId ? "Restart authenticator setup" : "Set up authenticator"}
          </Button>
        </div>
      ) : null}

      {enrollment ? (
        <div className="space-y-4">
          <div className="flex justify-center rounded-lg border bg-white p-4">
            {/* Supabase returns a self-contained SVG data URL for this one-time setup QR. */}
            <Image
              src={enrollment.qrCode}
              alt="Authenticator setup QR code"
              width={192}
              height={192}
              unoptimized
              className="h-48 w-48"
            />
          </div>
          <p className="text-sm text-muted-foreground">If you can’t scan it, enter this setup key in your authenticator app:</p>
          <p className="overflow-wrap-anywhere rounded-md bg-muted px-3 py-2 font-mono text-sm">{enrollment.secret}</p>
        </div>
      ) : null}

      {(mode === "challenge" || enrollment) ? (
        <div className="space-y-3">
          <label htmlFor="totp-code" className="text-sm font-medium">Authenticator code</label>
          <Input
            id="totp-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            maxLength={8}
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
            placeholder="000000"
            className="h-11 text-center font-mono text-lg tracking-[0.35em]"
          />
          <Button onClick={verifyCode} disabled={busy} className="w-full">
            {busy ? "Verifying…" : mode === "enroll" ? "Enable MFA and continue" : "Verify and continue"}
          </Button>
        </div>
      ) : null}

      {error ? <p role="alert" className="text-sm text-red-700">{error}</p> : null}
    </div>
  )
}
