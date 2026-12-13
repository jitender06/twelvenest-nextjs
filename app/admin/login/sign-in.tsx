"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"

export function AdminGoogleSignIn({ configured }: { configured: boolean }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  async function signIn() {
    setError("")
    setBusy(true)

    try {
      const supabase = createClient()
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: { prompt: "select_account", hd: "gmail.com" },
        },
      })

      if (authError) throw authError
    } catch {
      setError("Could not start Google sign-in. Check the Supabase configuration and try again.")
      setBusy(false)
    }
  }

  return (
    <div className="space-y-3">
      {error ? <p role="alert" className="text-sm text-red-700">{error}</p> : null}
      <Button className="h-11 w-full" onClick={signIn} disabled={!configured || busy}>
        {busy ? "Opening Google…" : "Continue with Google"}
      </Button>
    </div>
  )
}
