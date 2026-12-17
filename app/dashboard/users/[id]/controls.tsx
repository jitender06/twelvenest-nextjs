"use client"
import { useActionState } from "react"
import { changeAccess } from "./actions"
export function Controls({
  id,
  name,
  suspended,
}: {
  id: string
  name: string
  suspended: boolean
}) {
  const [error, submit, pending] = useActionState(changeAccess, "")
  const verb = suspended ? "Restore" : "Suspend"
  return (
    <details className="rounded-xl border bg-card p-4 text-sm">
      <summary className="cursor-pointer font-medium">{verb} account</summary>
      <form action={submit} className="mt-4 grid gap-3">
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="operation" value={suspended ? "restore" : "suspend"} />
        <p className="text-muted-foreground">
          {suspended
            ? "This restores access to restricted app actions."
            : "This restricts app actions without deleting the account or ending swaps."}
        </p>
        <label className="grid gap-2">
          Reason for the audit log
          <textarea
            required
            maxLength={1000}
            name="reason"
            className="min-h-20 rounded-lg border p-3"
          />
        </label>
        <label>
          <input type="checkbox" name="confirm" required /> Confirm {verb.toLowerCase()} for {name}
        </label>
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
        <button
          disabled={pending}
          className={
            "w-fit rounded-lg px-4 py-2 text-white disabled:opacity-50 " +
            (suspended ? "bg-emerald-700" : "bg-red-700")
          }
        >
          {pending ? "Saving…" : verb + " account"}
        </button>
      </form>
    </details>
  )
}
