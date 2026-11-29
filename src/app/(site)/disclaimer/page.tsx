import type { Metadata } from "next"
import { AlertTriangle } from "lucide-react"

export const metadata: Metadata = {
  title: "Disclaimer",
  description:
    "ExamMitra information is for reference only. Always verify details on the official website before applying.",
}

export default function DisclaimerPage() {
  return (
    <div className="container-page py-8 sm:py-10">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-brand-orange/10 text-brand-orange">
          <AlertTriangle className="size-5" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Disclaimer</h1>
          <p className="text-sm text-muted-foreground">
            Please read before you apply.
          </p>
        </div>
      </div>

      <div className="mt-6 max-w-2xl space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          All information published on ExamMitra is for reference purposes only.
          While we try our best to keep details accurate and up to date, dates,
          fees, eligibility, vacancies and other details can change at any time.
        </p>
        <p>
          Students must verify every detail on the official website or official
          notification before applying or paying any fee. ExamMitra is not
          responsible for any loss arising from reliance on the information
          shown here.
        </p>
        <p>
          ExamMitra is an information portal and is not affiliated with any
          government body, board or recruitment agency.
        </p>
      </div>
    </div>
  )
}
