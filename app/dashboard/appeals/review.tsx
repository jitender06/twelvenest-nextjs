"use client"
import { useActionState } from "react"
import { Button } from "@/components/ui/button"
import { reviewAppeal } from "./actions"

export function Review({ id }: { id: string }) {
  const [error, submit, pending] = useActionState(reviewAppeal, "")
  return (
    <form action={submit} className="grid gap-3 border-t pt-4">
      <input type="hidden" name="id" value={id} />
      <label htmlFor="note" className="font-semibold">
        Private review note
      </label>
      <textarea
        id="note"
        name="note"
        required
        maxLength={1000}
        className="min-h-24 rounded-lg border bg-background p-3"
      />
      <p className="text-muted-foreground">
        Approval reverses only this decision if it still applies. Rejection leaves access unchanged.
        The user receives the outcome without your note.
      </p>
      <label className="flex gap-2">
        <input type="checkbox" name="confirm" required />I have reviewed this decision and the
        appeal.
      </label>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <fieldset disabled={pending} className="flex flex-wrap items-center gap-2">
        <Button type="submit" name="decision" value="approve">
          Approve appeal
        </Button>
        <Button type="submit" variant="destructive" name="decision" value="reject">
          Reject appeal
        </Button>
        {pending && <span role="status">Saving…</span>}
      </fieldset>
    </form>
  )
}
