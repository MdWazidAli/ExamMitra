import type { Metadata } from "next"
import { Mail, MessageCircle } from "lucide-react"

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Report a mistake or share feedback with the ExamMitra team by email or WhatsApp.",
}

const CONTACT_EMAIL = "abdullah856164@gmail.com"
const CONTACT_WHATSAPP_DISPLAY = "+91 62043 97370"
const CONTACT_WHATSAPP_MESSAGE = "Namaste, mujhe ExamMitra ke baare mein poochna hai"
const CONTACT_WHATSAPP_LINK = `https://wa.me/916204397370?text=${encodeURIComponent(
  CONTACT_WHATSAPP_MESSAGE
)}`

export default function ContactPage() {
  return (
    <div className="container-page py-8 sm:py-10">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-brand-orange/10 text-brand-orange">
          <Mail className="size-5" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Contact Us</h1>
          <p className="text-sm text-muted-foreground">
            Found a mistake or have a suggestion? Let us know.
          </p>
        </div>
      </div>

      <div className="mt-6 max-w-2xl">
        <p className="text-sm leading-relaxed text-muted-foreground">
          If you spot an incorrect date, fee or link, please report it so we can
          fix it quickly. Reach us on either channel below.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="flex items-start gap-3 rounded-2xl border bg-card p-4 transition-colors hover:border-brand/40 hover:bg-muted/40"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
              <Mail className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-muted-foreground">
                Email
              </p>
              <p className="mt-0.5 truncate text-sm font-semibold">
                {CONTACT_EMAIL}
              </p>
            </div>
          </a>

          <a
            href={CONTACT_WHATSAPP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-3 rounded-2xl border bg-card p-4 transition-colors hover:border-brand/40 hover:bg-muted/40"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              <MessageCircle className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-muted-foreground">
                WhatsApp
              </p>
              <p className="mt-0.5 text-sm font-semibold">
                {CONTACT_WHATSAPP_DISPLAY}
              </p>
            </div>
          </a>
        </div>

        <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
          We usually reply within 1–2 working days. For urgent updates, always
          check the official notification first.
        </p>
      </div>
    </div>
  )
}
