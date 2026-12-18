"use client"

import Image from "next/image"
import { useRef, useState } from "react"

export function EvidenceGallery({ urls }: { urls: (string | null)[] }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const [failed, setFailed] = useState<Set<string>>(() => new Set())
  const current = selected === null ? null : urls[selected]
  function unavailable(url: string) {
    setFailed((previous) => new Set(previous).add(url))
  }
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {urls.map((url, i) =>
          url && !failed.has(url) ? (
            <button
              type="button"
              key={i}
              className="relative aspect-square rounded-lg border bg-muted/40 hover:ring-2 hover:ring-primary"
              aria-label={"Preview attachment " + (i + 1)}
              onClick={() => {
                setSelected(i)
                dialog.current?.showModal()
              }}
            >
              <Image
                unoptimized
                fill
                src={url}
                alt={"Reported attachment " + (i + 1)}
                className="rounded-lg object-contain"
                referrerPolicy="no-referrer"
                onError={() => unavailable(url)}
              />
            </button>
          ) : (
            <div
              key={i}
              className="grid aspect-square place-items-center rounded-lg border border-dashed p-2 text-center text-xs text-muted-foreground"
            >
              Attachment {i + 1} unavailable
            </div>
          ),
        )}
      </div>
      <dialog
        ref={dialog}
        onClose={() => setSelected(null)}
        aria-label="Evidence preview"
        className="fixed inset-0 m-auto h-dvh max-h-none w-screen max-w-none bg-black text-white backdrop:bg-black"
      >
        <div className="flex h-full flex-col">
          <header className="flex items-center justify-between p-4">
            <span>
              Attachment {(selected ?? 0) + 1} of {urls.length}
            </span>
            <button
              type="button"
              className="rounded-lg border px-4 py-2"
              onClick={() => dialog.current?.close()}
            >
              Close
            </button>
          </header>
          <div className="relative grid min-h-0 flex-1 place-items-center">
            {current && !failed.has(current) ? (
              <Image
                unoptimized
                fill
                src={current}
                alt="Full reported attachment"
                className="object-contain"
                referrerPolicy="no-referrer"
                onError={() => unavailable(current)}
              />
            ) : (
              <p>Attachment unavailable. Refresh the report to retry.</p>
            )}
          </div>
          {urls.length > 1 && (
            <div className="flex justify-between p-4">
              {[-1, 1].map((step) => (
                <button
                  type="button"
                  key={step}
                  className="rounded-lg border px-4 py-2"
                  onClick={() => setSelected(((selected ?? 0) + step + urls.length) % urls.length)}
                >
                  {step < 0 ? "Previous" : "Next"}
                </button>
              ))}
            </div>
          )}
        </div>
      </dialog>
    </>
  )
}
