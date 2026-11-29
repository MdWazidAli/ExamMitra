import { ArrowUpRight, BookOpenCheck } from "lucide-react"

import type { AffiliateLink } from "@/lib/types"

export function AffiliateBox({ links }: { links: AffiliateLink[] }) {
  if (links.length === 0) return null

  return (
    <section className="overflow-hidden rounded-2xl border bg-card">
      <div className="flex items-start gap-3 border-b bg-muted/40 px-4 py-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
          <BookOpenCheck className="size-4.5" />
        </span>
        <div>
          <h2 className="text-sm font-bold">
            ExamMitra Recommended Books &amp; Mock Tests
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Handpicked to help you prepare smarter.
          </p>
        </div>
      </div>

      <div className="divide-y">
        {links.map((link) => (
          <a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="sponsored nofollow noopener noreferrer"
            className="group flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-sm font-semibold">{link.title}</span>
                {link.badge && (
                  <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-bold text-brand">
                    {link.badge}
                  </span>
                )}
              </div>
              {link.description && (
                <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                  {link.description}
                </p>
              )}
            </div>
            <span className="grid size-8 shrink-0 place-items-center rounded-lg border text-muted-foreground transition-colors group-hover:border-brand/40 group-hover:text-brand">
              <ArrowUpRight className="size-4" />
            </span>
          </a>
        ))}
      </div>

      <p className="border-t px-4 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
        These are partner links. ExamMitra may earn a small commission at no
        extra cost to you.
      </p>
    </section>
  )
}
