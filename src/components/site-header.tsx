"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bookmark, Menu } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet"
import { Logo } from "@/components/logo"
import { ThemeToggle } from "@/components/theme-toggle"
import { useSavedJobs } from "@/hooks/use-saved-jobs"

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/news", label: "Trending News" },
  { href: "/latest-jobs", label: "Latest Jobs" },
  { href: "/admit-card", label: "Admit Card" },
  { href: "/result", label: "Result" },
  { href: "/answer-key", label: "Answer Key" },
  { href: "/syllabus", label: "Syllabus" },
  { href: "/admission", label: "Admission" },
]

export function SiteHeader() {
  const pathname = usePathname()
  const { count, ready } = useSavedJobs()
  const [open, setOpen] = React.useState(false)

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href)

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-0.5 lg:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive(item.href)
                  ? "bg-brand-soft text-brand"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <Button
            asChild
            className="hidden bg-brand-orange text-white shadow-sm hover:bg-brand-orange/90 sm:inline-flex"
          >
            <Link href="/saved">
              <Bookmark className="size-4" />
              <span className="hidden md:inline">My Saved Jobs</span>
              <span className="md:hidden">Saved</span>
              {ready && count > 0 && (
                <span className="ml-0.5 grid min-w-5 place-items-center rounded-full bg-white/25 px-1.5 text-xs font-bold">
                  {count}
                </span>
              )}
            </Link>
          </Button>

          <Button
            asChild
            variant="ghost"
            size="icon"
            className="relative sm:hidden"
            aria-label="Saved jobs"
          >
            <Link href="/saved">
              <Bookmark className="size-5" />
              {ready && count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 grid min-w-4 place-items-center rounded-full bg-brand-orange px-1 text-[10px] font-bold text-white">
                  {count}
                </span>
              )}
            </Link>
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader className="border-b">
                <SheetTitle>
                  <Logo compact />
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4">
                {NAV_ITEMS.map((item) => (
                  <SheetClose asChild key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        isActive(item.href)
                          ? "bg-brand-soft text-brand"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      {item.label}
                    </Link>
                  </SheetClose>
                ))}
                <SheetClose asChild>
                  <Button
                    asChild
                    className="mt-3 bg-brand-orange text-white hover:bg-brand-orange/90"
                  >
                    <Link href="/saved">
                      <Bookmark className="size-4" />
                      My Saved Jobs
                      {ready && count > 0 && (
                        <span className="ml-1 rounded-full bg-white/25 px-1.5 text-xs font-bold">
                          {count}
                        </span>
                      )}
                    </Link>
                  </Button>
                </SheetClose>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
