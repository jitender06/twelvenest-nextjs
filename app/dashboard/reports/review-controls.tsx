"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { reviewContentReport } from "./actions"

export function ReviewControls({ reportId }: { reportId: string }) {
  const [reason, setReason] = useState("")

  function confirmAction(event: React.MouseEvent<HTMLButtonElement>) {
    const action = event.currentTarget.value
    const prompts: Record<string, string> = {
      dismiss: "Resolve this report as dismissed?",
      hide: "Hide the reported content from TwelveNest and resolve this report?",
      restrict: "Suspend the reported account and resolve this report?",
    }

    if (!window.confirm(prompts[action] ?? "Apply this review action?")) {
      event.preventDefault()
    }
  }

  return (
    <form action={reviewContentReport} className="space-y-3 border-t pt-4">
      <input type="hidden" name="reportId" value={reportId} />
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
      <div className="flex flex-wrap gap-2">
        <Button type="submit" name="action" value="dismiss" variant="outline" onClick={confirmAction}>
          Dismiss report
        </Button>
        <Button type="submit" name="action" value="hide" variant="secondary" onClick={confirmAction}>
          Hide content
        </Button>
        <Button type="submit" name="action" value="restrict" variant="destructive" onClick={confirmAction}>
          Suspend account
        </Button>
      </div>
    </form>
  )
}
