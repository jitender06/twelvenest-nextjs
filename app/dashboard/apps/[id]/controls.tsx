"use client"
import { useActionState, useState } from "react"
import { moderateListing } from "./actions"
export function CopyPackage({ value }: { value: string }) {
  const [label, setLabel] = useState("Copy package")
  return (
    <button
      className="text-xs underline"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value)
          setLabel("Copied")
        } catch {
          setLabel("Select the package to copy")
        }
      }}
    >
      {label}
    </button>
  )
}
export function Controls({ id, restricted }: { id: string; restricted: boolean }) {
  const [error, submit, pending] = useActionState(moderateListing, "")
  const title = restricted ? "Restore listing preferences" : "Hide listing"
  return (
    <details className="rounded-xl border bg-card p-4 text-sm">
      <summary className="cursor-pointer font-medium">{title}</summary>
      <form action={submit} className="mt-4 grid gap-3">
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="operation" value={restricted ? "restore" : "hide"} />
        <p>
          {restricted
            ? "The previous listing and recruiting settings will apply again. Cancelled requests stay cancelled."
            : "This removes the app from Swap, cancels pending requests in both directions and blocks new requests. Active swaps continue."}
        </p>
        <label className="grid gap-2">
          Reason shared with the developer and saved in the audit log
          <textarea
            required
            name="reason"
            maxLength={1000}
            className="min-h-20 rounded-lg border p-3"
          />
        </label>
        <label>
          <input type="checkbox" name="confirm" required /> Confirm this change and notify the
          developer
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
            (restricted ? "bg-emerald-700" : "bg-red-700")
          }
        >
          {pending ? "Saving…" : title}
        </button>
      </form>
    </details>
  )
}
