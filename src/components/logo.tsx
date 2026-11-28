import Link from "next/link"
import { ShieldCheck } from "lucide-react"
import { cn } from "@/lib/utils"

export function Logo({
  className,
  compact = false,
}: {
  className?: string
  compact?: boolean
}) {
  return (
    <Link
      href="/"
      className={cn("group flex items-center gap-2.5", className)}
      aria-label="ExamMitra home"
    >
      <span className="relative grid size-10 place-items-center rounded-xl bg-brand-surface text-white shadow-sm ring-1 ring-brand/20 transition-transform group-hover:-rotate-3">
        <ShieldCheck className="size-6" strokeWidth={2.4} />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-lg font-extrabold tracking-tight">
          Exam<span className="text-brand-orange">Mitra</span>
        </span>
        {!compact && (
          <span className="mt-1 text-[11px] font-medium tracking-wide text-muted-foreground">
            Students ka dost
          </span>
        )}
      </span>
    </Link>
  )
}
