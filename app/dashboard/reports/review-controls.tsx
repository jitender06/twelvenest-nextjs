"use client"

import { useFormStatus } from "react-dom"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { reviewContentReport } from "./actions"

type Controls = {
  group?: { total: number; version: string } | null
  reportId: string
  canHide: boolean
  canSuspend: boolean
  limited: boolean
  listing: boolean
  back: string
}
export function ReviewControls({ group, reportId, canHide, canSuspend, limited, listing, back }: Controls) {
  const [all, setAll] = useState(false)
  const [reason, setReason] = useState("")

  function confirmAction(event: React.MouseEvent<HTMLButtonElement>) {
    const action = event.currentTarget.value
    const prompts: Record<string, string> = {
      dismiss: "Resolve this report as dismissed?",
      hide: listing
        ? "Hide this app from discovery and resolve the report? Pending requests may be cancelled. Active swaps continue."
        : "Hide the reported content from TwelveNest and resolve this report?",
      warn: "Send a community warning and resolve this report? Access stays unchanged.",
      limit_24h: "Pause posting and messaging for 24 hours and resolve this report?",
      limit_7d: "Pause posting and messaging for 7 days and resolve this report?",
      restrict: "Suspend the reported account and resolve this report?",
    }

    const outcome = action === "dismiss"
      ? "Only the reporter will receive a review update. No action will be taken."
      : "The reporter will be told that action was taken. Your note and the specific action stay private."
    const scope = all && group
      ? "Resolve all " + group.total + " open reports on this content, including other pages? Each reporter gets one update."
      : outcome
    if (!window.confirm([prompts[action], scope].join("\n\n"))) {
      event.preventDefault()
    }
  }

  return (
    <form action={reviewContentReport} className="space-y-3 border-t pt-4">
      <input type="hidden" name="back" value={back} />
      <input type="hidden" name="reportId" value={reportId} />
      {group && (
        <label className="flex items-start gap-3 rounded-lg border bg-muted/40 p-3 text-sm">
          <input type="checkbox" className="mt-1" name="groupVersion" value={group.version}
            checked={all} onChange={(event) => setAll(event.target.checked)} />
          <span>
            <strong>Apply to all {group.total} open reports on this content</strong>
            <span className="block text-muted-foreground">
              Includes all pages and reasons. Leave unchecked to review only this report.
            </span>
          </span>
        </label>
      )}
      <label htmlFor={`reason-${reportId}`} className="block text-sm font-medium">
        Review note <span className="text-muted-foreground">(required for the audit log)</span>
      </label>
      <textarea
        id={`reason-${reportId}`}
        name="reason"
        required
        minLength={1}
        maxLength={1000}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        placeholder="Briefly explain the decision"
        className="min-h-20 w-full resize-y rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      />
      {canSuspend && (
        <p className="text-sm text-muted-foreground">
          Warnings leave access unchanged. Timed limits pause posts, messages and swap notes.
          Testing and support stay available. The review note stays private.
        </p>
      )}
      <ActionGroup>
        <Button
          type="submit"
          name="action"
          value="dismiss"
          variant="outline"
          onClick={confirmAction}
        >
          Dismiss report
        </Button>
        {canHide && (
          <Button
            type="submit"
            name="action"
            value="hide"
            variant="secondary"
            onClick={confirmAction}
          >
            {listing ? "Hide listing" : "Hide content"}
          </Button>
        )}
        {canSuspend && (
          <Button type="submit" name="action" value="warn" variant="outline" onClick={confirmAction}>
            Send warning
          </Button>
        )}
        {canSuspend && !limited && (
          <>
            <Button type="submit" name="action" value="limit_24h" variant="secondary" onClick={confirmAction}>
              Restrict for 24 hours
            </Button>
            <Button type="submit" name="action" value="limit_7d" variant="secondary" onClick={confirmAction}>
              Restrict for 7 days
            </Button>
          </>
        )}
        {canSuspend && (
          <Button
            type="submit"
            name="action"
            value="restrict"
            variant="destructive"
            onClick={confirmAction}
          >
            Suspend account
          </Button>
        )}
      </ActionGroup>
    </form>
  )
}

function ActionGroup({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus()
  return (
    <fieldset className="flex flex-wrap items-center gap-2" disabled={pending}>
      {children}
      {pending && <span role="status">Saving…</span>}
    </fieldset>
  )
}
