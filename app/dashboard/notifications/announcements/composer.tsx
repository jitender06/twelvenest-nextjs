"use client"
import { useState, useTransition } from "react"
import { campaign, searchMembers, cancelCampaign } from "./actions"
import { audiences, destinations, audience, destination, type Draft, type Preview } from "./model"

const field = "mt-1 w-full rounded-lg border bg-background px-3 py-2.5 text-sm font-normal"
const primary =
  "rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50"
const messages = {
  scheduled: "Schedule saved. Check Scheduled in announcement history.",
  stale: "This schedule has changed or is already due. Refresh history.",
  queued: "Announcement queued. Refresh history to see progress.",
  duplicate: "This submission or an overlapping announcement is already recorded. Check history.",
  invalid: "Check the recipient, message and future delivery time.",
  empty: "No eligible recipients found.",
  unknown: "Could not confirm the result. Check history before trying again.",
}

function localValue(d: Date) {
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}
type Existing = { draft: Draft; revision: number; at: string }
export function Composer({ existing }: { existing?: Existing }) {
  const [later, setLater] = useState(false)
  const [local, setLocal] = useState("")
  const [zone, setZone] = useState("")
  const [cancel, setCancel] = useState(false)
  const [instant, setInstant] = useState("")
  const [form, setForm] = useState<Draft | null>(null)
  const [review, setReview] = useState<Preview | null>(null)
  const [busy, start] = useTransition()
  const [notice, setNotice] = useState("")
  const [q, setQuery] = useState("")
  const [matches, setMatches] = useState<{ name: string; email: string }[]>([])
  function reset() {
    setCancel(false)
    setLocal("")
    setInstant("")
    setLater(!!existing)
    setZone(Intl.DateTimeFormat().resolvedOptions().timeZone)
    setQuery("")
    setMatches([])
    setReview(null)
    setNotice("")
    setForm(null)
  }
  function update(changes: Partial<Draft>) {
    if (!form) return
    setForm({ ...form, ...changes })
    setReview(null)
    setNotice("")
  }
  function send(d: Draft) {
    let timing: Parameters<typeof campaign>[2]
    if (later) {
      const chosen = new Date(local)
      if (
        !Number.isFinite(chosen.getTime()) ||
        chosen.getTime() <= Date.now() ||
        localValue(chosen) !== local ||
        zone !== Intl.DateTimeFormat().resolvedOptions().timeZone
      ) {
        setReview(null)
        setNotice("Choose a valid future date and time in your current time zone.")
        return
      }
      timing = { at: chosen.toISOString(), zone, revision: existing?.revision ?? 0 }
      setInstant(timing.at)
    }
    start(async () => {
      try {
        const res = await campaign(d, review?.signature ?? null, timing)
        if (res.status === "preview") {
          setReview(res)
          setNotice(review ? "The audience changed. Check the new counts before confirming." : "")
          return
        }
        if (["scheduled", "stale", "queued", "duplicate"].includes(res.status)) reset()
        else setReview(null)
        setNotice(messages[res.status])
      } catch {
        setNotice(messages.unknown)
      }
    })
  }
  return (
    <div className="space-y-3">
      {!form && existing ? (
        <div className="flex flex-wrap items-center gap-3">
          {cancel ? (
            <>
              <span>Cancel this announcement before it sends?</span>
              <button
                type="button"
                disabled={busy}
                className="rounded-lg bg-destructive px-3 py-2 text-white"
                onClick={() =>
                  start(async () => {
                    try {
                      const ok = await cancelCampaign(existing.draft.id, existing.revision)
                      setNotice(ok ? "Cancelled." : messages.stale)
                    } catch {
                      setNotice("Could not confirm cancellation. Refresh history.")
                    }
                    setCancel(false)
                  })
                }
              >
                {busy ? "Cancelling…" : "Confirm cancellation"}
              </button>
              <button type="button" disabled={busy} onClick={() => setCancel(false)}>
                Keep scheduled
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="rounded-lg border px-3 py-2"
                onClick={() => {
                  reset()
                  setLocal(localValue(new Date(existing.at)))
                  setForm(existing.draft)
                }}
              >
                Edit schedule
              </button>
              <button type="button" className="text-destructive" onClick={() => setCancel(true)}>
                Cancel schedule
              </button>
            </>
          )}
        </div>
      ) : !form ? (
        <button
          className={primary}
          onClick={() => {
            reset()
            setForm({
              id: crypto.randomUUID(),
              title: "",
              body: "",
              audience: "individual",
              destination: "details",
              email: "",
              push: false,
            })
          }}
        >
          New announcement
        </button>
      ) : (
        <form
          className="rounded-xl border bg-card p-5 text-sm"
          onSubmit={(e) => {
            e.preventDefault()
            if (!busy) send(form)
          }}
        >
          <fieldset disabled={busy} className="space-y-4">
            <h2 className="text-lg font-semibold">
              {review ? "Confirm announcement" : existing ? "Edit schedule" : "New announcement"}
            </h2>
            {!review ? (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="md:col-span-2 space-y-3">
                  {!existing && (
                    <fieldset className="flex flex-wrap gap-x-5 gap-y-2">
                      <legend className="mb-2 font-medium">When to send</legend>
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="timing"
                          checked={!later}
                          onChange={() => setLater(false)}
                        />
                        Send now
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="timing"
                          checked={later}
                          onChange={() => setLater(true)}
                        />
                        Schedule for later
                      </label>
                    </fieldset>
                  )}
                  {later && (
                    <div className="rounded-lg border bg-muted/30 p-3">
                      <label>
                        Delivery date and time · {zone}
                        <input
                          className={field}
                          type="datetime-local"
                          required
                          value={local}
                          onChange={(e) => setLocal(e.target.value)}
                        />
                      </label>
                      <p className="mt-2 text-xs text-muted-foreground">
                        One send time worldwide. Processing starts on the next available minute.
                      </p>
                    </div>
                  )}
                </div>
                <label>
                  Audience
                  <select
                    className={field}
                    value={form.audience}
                    onChange={(e) => {
                      update({ audience: audience.parse(e.target.value), email: "" })
                      setQuery("")
                      setMatches([])
                    }}
                  >
                    {audience.options.map((k) => (
                      <option key={k} value={k}>
                        {audiences[k]}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Delivery
                  <select
                    className={field}
                    value={form.push ? "push" : "inbox"}
                    onChange={(e) => update({ push: e.target.value === "push" })}
                  >
                    <option value="inbox">In-app only</option>
                    <option value="push">In-app + push</option>
                  </select>
                </label>
                {form.audience === "individual" && (
                  <div className="md:col-span-2">
                    <label>Recipient</label>
                    {form.email ? (
                      <div className="mt-2 flex flex-wrap gap-3">
                        <span className="break-all">{form.email}</span>
                        <button
                          className="underline"
                          type="button"
                          onClick={() => update({ email: "" })}
                        >
                          Change
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-end gap-2">
                          <input
                            aria-label="Recipient name or email"
                            className={field}
                            type="search"
                            placeholder="Developer name or email"
                            value={q}
                            maxLength={254}
                            onChange={(e) => {
                              setMatches([])
                              setQuery(e.target.value)
                              setNotice("")
                            }}
                          />
                          <button
                            type="button"
                            className="rounded-lg border px-4 py-2.5"
                            disabled={q.trim().length < 2}
                            onClick={() =>
                              start(async () => {
                                const users = await searchMembers(q).catch(() => null)
                                setMatches(users ?? [])
                                setNotice(
                                  users?.length
                                    ? ""
                                    : users
                                      ? "No active accounts found."
                                      : "Search failed. Try again.",
                                )
                              })
                            }
                          >
                            Search
                          </button>
                        </div>
                        {matches.map((m) => (
                          <button
                            key={m.email}
                            type="button"
                            className="block w-full break-all border-b p-3 text-left hover:bg-muted"
                            onClick={() => {
                              update({ email: m.email })
                              setMatches([])
                            }}
                          >
                            {m.name} · {m.email}
                          </button>
                        ))}
                      </>
                    )}
                  </div>
                )}
                <label className="md:col-span-2">
                  Title · {form.title.length}/80
                  <input
                    required
                    className={field}
                    value={form.title}
                    maxLength={80}
                    onChange={(e) => update({ title: e.target.value })}
                  />
                </label>
                <label className="md:col-span-2">
                  Message · {form.body.length}/500
                  <textarea
                    required
                    rows={4}
                    className={field}
                    value={form.body}
                    maxLength={500}
                    onChange={(e) => update({ body: e.target.value })}
                  />
                </label>
                <label>
                  Open from announcement
                  <select
                    className={field}
                    value={form.destination}
                    onChange={(e) => update({ destination: destination.parse(e.target.value) })}
                  >
                    {destination.options.map((k) => (
                      <option key={k} value={k}>
                        {destinations[k]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            ) : (
              <>
                <div className="max-w-xl space-y-2 rounded-xl border bg-muted/40 p-4 wrap-anywhere">
                  <p className="text-xs text-muted-foreground">TwelveNest · Announcement</p>
                  <p className="font-semibold">{form.title.trim()}</p>
                  <p className="whitespace-pre-wrap">{form.body.trim()}</p>
                  <p className="text-xs font-medium">{destinations[form.destination]}</p>
                </div>
                {later && instant && (
                  <p className="font-medium">
                    Scheduled for{" "}
                    {new Date(instant).toLocaleString(undefined, {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: zone,
                    })}{" "}
                    · {zone} ({new Date(instant).toUTCString()})
                  </p>
                )}
                <p className="break-all">
                  {later ? "Estimated reach · " : ""}
                  {form.email || audiences[form.audience]} · {review.total} inbox recipients ·{" "}
                  {form.push ? review.eligible + " eligible for push" : "In-app only"}
                </p>
                {form.push && (
                  <p className="text-muted-foreground">
                    {form.audience === "individual"
                      ? "Individual push alerts hide the message until opened."
                      : "The title and up to 180 characters may appear on lock screens."}
                  </p>
                )}
                <p>
                  {later
                    ? "The audience is selected at send time. Edit or cancel before the scheduled time."
                    : "Sending cannot be undone. Recipients are checked again during processing."}
                </p>
              </>
            )}
            <div className="flex flex-wrap items-center gap-4">
              <button
                className={primary}
                disabled={
                  busy ||
                  !form.title.trim() ||
                  !form.body.trim() ||
                  (form.audience === "individual" && !form.email)
                }
              >
                {busy
                  ? "Working…"
                  : review
                    ? later
                      ? existing
                        ? "Confirm changes"
                        : "Confirm and schedule"
                      : "Confirm and send"
                    : "Preview"}
              </button>
              {review && (
                <button
                  type="button"
                  onClick={() => {
                    setReview(null)
                    setNotice("")
                  }}
                >
                  Edit
                </button>
              )}
              <button type="button" onClick={reset}>
                Cancel
              </button>
            </div>
          </fieldset>
        </form>
      )}
      {notice && (
        <p role="status" className="rounded-lg border p-3 text-sm">
          {notice}
        </p>
      )}
    </div>
  )
}
