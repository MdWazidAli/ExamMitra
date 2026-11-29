import type { Metadata } from "next"
import { ShieldCheck } from "lucide-react"

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How ExamMitra handles cookies, saved jobs stored in your browser, and third-party advertising.",
}

export default function PrivacyPolicyPage() {
  return (
    <div className="container-page py-8 sm:py-10">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-brand-orange/10 text-brand-orange">
          <ShieldCheck className="size-5" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-sm text-muted-foreground">
            What we collect and how we use it.
          </p>
        </div>
      </div>

      <div className="mt-6 max-w-2xl space-y-6 text-sm leading-relaxed text-muted-foreground">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">Cookies</h2>
          <p>
            ExamMitra uses cookies and similar technologies to keep the site
            working smoothly and to understand how it is used. You can clear or
            block cookies in your browser settings at any time, though some
            features may not work as expected.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">
            Saved jobs stored in your browser
          </h2>
          <p>
            The posts you bookmark are saved using your browser&apos;s local
            storage. This data stays on your own device, is never sent to us,
            and is not linked to any account.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">
            Third-party ads
          </h2>
          <p>
            We may display advertisements from third-party networks such as
            Google AdSense. These partners may use cookies to show ads based on
            your visits to this and other websites. Their use of information is
            governed by their own privacy policies.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">
            Information we do not collect
          </h2>
          <p>
            ExamMitra does not require you to create an account or share
            personal details to browse job updates. If you contact us by email
            or WhatsApp, we use your message only to respond to you.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">
            Changes to this policy
          </h2>
          <p>
            We may update this policy from time to time. Any changes will be
            posted on this page.
          </p>
        </section>
      </div>
    </div>
  )
}
