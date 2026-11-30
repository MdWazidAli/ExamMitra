import Link from "next/link"
import { ExternalLink, LayoutList, Settings, ShieldCheck } from "lucide-react"

import { Logo } from "@/components/logo"
import { AdminLogout } from "@/components/admin/admin-logout"
import { Button } from "@/components/ui/button"

export function AdminHeader({
  title,
  subtitle,
  action,
}: {
  title: string
  subtitle?: string
  action?: React.ReactNode
}) {
  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Logo compact />
        <div className="flex items-center gap-1.5">
          <Button asChild variant="ghost" size="sm" className="px-2 sm:px-3">
            <Link href="/admin/posts" aria-label="Manage posts">
              <LayoutList className="size-4" />
              <span className="hidden sm:inline">Posts</span>
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm" className="px-2 sm:px-3">
            <Link href="/admin/settings" aria-label="Settings">
              <Settings className="size-4" />
              <span className="hidden sm:inline">Settings</span>
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
            <Link href="/" target="_blank">
              <ExternalLink className="size-4" />
              View site
            </Link>
          </Button>
          <AdminLogout />
        </div>
      </div>
      <div className="mx-auto w-full max-w-6xl px-4 pb-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-wide text-brand uppercase">
              <ShieldCheck className="size-3.5" />
              Admin Panel
            </p>
            <h1 className="mt-0.5 text-xl font-extrabold tracking-tight sm:text-2xl">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>
            )}
          </div>
          {action}
        </div>
      </div>
    </header>
  )
}
