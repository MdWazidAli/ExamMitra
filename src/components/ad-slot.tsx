"use client"

import * as React from "react"
import Script from "next/script"

import { cn } from "@/lib/utils"

export type AdVariant = "leaderboard" | "rectangle" | "mobile"

const SIZES: Record<
  AdVariant,
  { box: string; dimensions: string; name: string }
> = {
  leaderboard: {
    box: "mx-auto h-[90px] w-full max-w-[728px]",
    dimensions: "728 × 90",
    name: "Leaderboard",
  },
  rectangle: {
    box: "h-[250px] w-full max-w-[300px]",
    dimensions: "300 × 250",
    name: "Medium rectangle",
  },
  mobile: {
    box: "h-16 w-full",
    dimensions: "320 × 50",
    name: "Mobile banner",
  },
}

export function AdSlot({
  variant,
  client,
  slotId,
  className,
}: {
  variant: AdVariant
  client?: string
  slotId?: string
  className?: string
}) {
  const size = SIZES[variant]
  const live = Boolean(client && slotId)

  React.useEffect(() => {
    if (!live) return
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] }
      w.adsbygoogle = w.adsbygoogle || []
      w.adsbygoogle.push({})
    } catch {
      // AdSense may not be ready yet; the script retries on load.
    }
  }, [live, client, slotId])

  if (live) {
    return (
      <div className={cn("w-full", className)}>
        {client && (
          <Script
            id={`adsbygoogle-init-${variant}`}
            strategy="afterInteractive"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`}
            crossOrigin="anonymous"
          />
        )}
        <ins
          className="adsbygoogle block"
          style={{ display: "block" }}
          data-ad-client={client}
          data-ad-slot={slotId}
          data-ad-format={variant === "mobile" ? "auto" : "auto"}
          data-full-width-responsive="true"
        />
      </div>
    )
  }

  return (
    <div
      role="complementary"
      aria-label="Advertisement placeholder"
      className={cn(
        "flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border bg-muted/30 text-center",
        size.box,
        className
      )}
    >
      <span className="text-[10px] font-semibold tracking-[0.18em] text-muted-foreground/70 uppercase">
        Advertisement
      </span>
      <span className="text-xs font-medium text-muted-foreground">
        {size.name} · {size.dimensions}
      </span>
    </div>
  )
}
