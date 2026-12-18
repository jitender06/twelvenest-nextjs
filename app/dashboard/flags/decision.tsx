"use client"

import { useState } from "react"
import { useFormStatus } from "react-dom"
import { reviewFlag } from "./actions"

function Submit() {
  const { pending } = useFormStatus()
  return (
    <button
      disabled={pending}
      className="rounded-lg bg-primary px-4 py-2 text-primary-foreground disabled:opacity-60"
    >
      {pending ? "Saving..." : "Save decision"}
    </button>
  )
}

export function FlagDecision({
  member,
  version,
  limited,
  name,
}: {
  member: string
  version: string
  limited: boolean
  name: string
}) {
  const [action, setAction] = useState("")
  return (
    <details className="border-t pt-3 text-sm">
      <summary className="cursor-pointer font-medium">Review flag</summary>
      <form
        action={reviewFlag}
        className="mt-3 space-y-3"
        onSubmit={(event) => {
          if (action !== "dismiss" && !window.confirm("Apply the selected action to " + name + "?"))
            event.preventDefault()
        }}
      >
        <input type="hidden" name="member" value={member} />
        <input type="hidden" name="version" value={version} />
        <select
          name="action"
          aria-label="Decision"
          required
          value={action}
          onChange={(e) => setAction(e.target.value)}
          className="w-full rounded-lg border bg-background p-2"
        >
          <option value="">Choose a decision</option>
          <option value="dismiss">Dismiss flag</option>
          <option value="warn">Send a warning</option>
          <option disabled={limited} value="limit_24h">
            Restrict posting for 24 hours
          </option>
          <option disabled={limited} value="limit_7d">
            Restrict posting for 7 days
          </option>
          <option value="suspend">Suspend account</option>
        </select>
        <textarea
          name="reason"
          aria-label="Internal review note"
          required
          maxLength={1000}
          placeholder="Internal review note (required)"
          className="block w-full rounded-lg border bg-background p-3"
        />
        <p className="text-muted-foreground">
          Review the evidence before acting. This clears the flag and keeps the reports separate.
        </p>
        <Submit />
      </form>
    </details>
  )
}
