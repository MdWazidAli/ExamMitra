"use client"

import * as React from "react"
import { Bookmark, BookmarkCheck, Check, Copy, Share2 } from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useSavedJobs } from "@/hooks/use-saved-jobs"

export function SaveButton({
  id,
  className,
  size = "default",
}: {
  id: string
  className?: string
  size?: "default" | "sm" | "lg"
}) {
  const { isSaved, toggle, ready } = useSavedJobs()
  const saved = ready && isSaved(id)

  return (
    <Button
      type="button"
      size={size}
      variant={saved ? "default" : "outline"}
      onClick={() => {
        toggle(id)
        toast.success(saved ? "Removed from saved jobs" : "Saved to your jobs")
      }}
      className={cn(saved && "bg-brand-surface hover:bg-brand-surface/90", className)}
    >
      {saved ? (
        <BookmarkCheck className="size-4" />
      ) : (
        <Bookmark className="size-4" />
      )}
      {saved ? "Saved" : "Save"}
    </Button>
  )
}

export function ShareButtons({
  title,
  className,
}: {
  title: string
  className?: string
}) {
  const [copied, setCopied] = React.useState(false)
  const [url, setUrl] = React.useState("")

  React.useEffect(() => {
    setUrl(window.location.href)
  }, [])

  function currentUrl() {
    return typeof window !== "undefined" ? window.location.href : ""
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(currentUrl())
      setCopied(true)
      toast.success("Link copied to clipboard")
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("Could not copy the link")
    }
  }

  const text = `${title} — via ExamMitra`

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <Button
        asChild
        variant="outline"
        className="border-emerald-600/30 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
      >
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Share2 className="size-4" />
          WhatsApp
        </a>
      </Button>
      <Button
        asChild
        variant="outline"
        className="border-sky-600/30 text-sky-700 hover:bg-sky-50 hover:text-sky-800 dark:text-sky-300 dark:hover:bg-sky-950/40"
      >
        <a
          href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Share2 className="size-4" />
          Telegram
        </a>
      </Button>
      <Button variant="outline" onClick={copyLink}>
        {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
        {copied ? "Copied" : "Copy link"}
      </Button>
    </div>
  )
}
