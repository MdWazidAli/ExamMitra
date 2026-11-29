import Link from "next/link"
import { Logo } from "@/components/logo"

const footerLinks = [
  { href: "/latest-jobs", label: "Latest Jobs" },
  { href: "/admit-card", label: "Admit Card" },
  { href: "/result", label: "Result" },
  { href: "/answer-key", label: "Answer Key" },
  { href: "/syllabus", label: "Syllabus" },
  { href: "/admission", label: "Admission" },
]

const legalLinks = [
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact Us" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/disclaimer", label: "Disclaimer" },
]

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t bg-brand-soft/40">
      <div className="container-page py-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm space-y-3">
            <Logo />
            <p className="text-sm leading-relaxed text-muted-foreground">
              India&apos;s cleaner, faster way to track government jobs, admit
              cards, results and admissions. Built for students, by students.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm sm:grid-cols-3">
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-muted-foreground transition-colors hover:text-brand"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/saved"
              className="text-muted-foreground transition-colors hover:text-brand"
            >
              Saved Jobs
            </Link>
          </div>
        </div>
        <nav
          aria-label="Site information"
          className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t pt-6 text-sm"
        >
          {legalLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-muted-foreground transition-colors hover:text-brand"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="mt-6 flex flex-col gap-2 border-t pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} ExamMitra. All rights reserved.</p>
          <p>
            ExamMitra is an information portal and is not affiliated with any
            government body.
          </p>
        </div>
      </div>
    </footer>
  )
}
