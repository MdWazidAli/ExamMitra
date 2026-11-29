import { MessageCircle, Send } from "lucide-react"

export function CommunityButtons({
  whatsappUrl,
  telegramUrl,
}: {
  whatsappUrl?: string
  telegramUrl?: string
}) {
  if (!whatsappUrl && !telegramUrl) return null

  return (
    <div className="mt-4 rounded-xl border bg-muted/30 p-3">
      <p className="text-xs font-semibold text-muted-foreground">
        Get instant job alerts on your phone
      </p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1ebe5b] focus-visible:ring-2 focus-visible:ring-[#25D366]/50 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <MessageCircle className="size-4" />
            Join ExamMitra WhatsApp Channel
          </a>
        )}
        {telegramUrl && (
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#229ED9] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1b8abf] focus-visible:ring-2 focus-visible:ring-[#229ED9]/50 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <Send className="size-4" />
            Join Telegram
          </a>
        )}
      </div>
    </div>
  )
}
