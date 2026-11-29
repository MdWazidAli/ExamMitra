"use client"

import * as React from "react"
import { X } from "lucide-react"

import { AdSlot } from "@/components/ad-slot"

const STORAGE_KEY = "examitra-mobile-ad-dismissed"

export function MobileStickyAd({
  client,
  slotId,
}: {
  client?: string
  slotId?: string
}) {
  const [dismissed, setDismissed] = React.useState<boolean | null>(null)

  React.useEffect(() => {
    try {
      setDismissed(window.localStorage.getItem(STORAGE_KEY) === "1")
    } catch {
      setDismissed(false)
    }
  }, [])

  if (dismissed !== false) return null

  function dismiss() {
    try {
      window.localStorage.setItem(STORAGE_KEY, "1")
    } catch {
      // Ignore storage failures; the banner still closes for this session.
    }
    setDismissed(true)
  }

  return (
    <>
      <div
        aria-hidden
        className="h-24 md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      />
      <div
        className="fixed inset-x-0 bottom-0 z-40 md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="relative border-t bg-background/95 px-3 py-2 backdrop-blur">
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss advertisement"
            className="absolute top-1 right-1 z-10 grid size-7 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
          <AdSlot
            variant="mobile"
            client={client}
            slotId={slotId}
            className="pr-8"
          />
        </div>
      </div>
    </>
  )
}
