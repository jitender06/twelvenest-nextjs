"use client"

import { useState, useTransition } from "react"
import { retryPush } from "./actions"

export function RetryPush({ id, jobKey }: { id: string; jobKey: string }) {
  const [pending, start] = useTransition()
  const [message, setMessage] = useState("")
  const [confirm, setConfirm] = useState(false)
  if (message)
    return (
      <p role="status" className="text-xs">
        {message}
      </p>
    )
  const button =
    "rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground disabled:opacity-60"
  if (!confirm)
    return (
      <button type="button" className={button} onClick={() => setConfirm(true)}>
        Retry push
      </button>
    )
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="text-sm">Queue one more attempt for this device? This action is logged.</p>
      <button
        type="button"
        className={button}
        disabled={pending}
        onClick={() =>
          start(async () => {
            try {
              const result = await retryPush(id, jobKey)
              setMessage(
                result === "queued"
                  ? "Retry queued."
                  : result === "ineligible"
                    ? "This job is no longer eligible."
                    : "Could not confirm the retry. Refresh to check its status.",
              )
            } catch {
              setMessage("Could not confirm the retry. Refresh to check its status.")
            }
          })
        }
      >
        {pending ? "Queuing…" : "Confirm retry"}
      </button>
      <button
        type="button"
        disabled={pending}
        className="text-sm underline"
        onClick={() => setConfirm(false)}
      >
        Cancel
      </button>
    </div>
  )
}
