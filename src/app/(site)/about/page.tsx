import type { Metadata } from "next"
import { Info } from "lucide-react"

export const metadata: Metadata = {
  title: "About Us",
  description:
    "ExamMitra helps students track government job notifications, admit cards, results, answer keys and syllabus in one clean place.",
}

export default function AboutPage() {
  return (
    <div className="container-page py-8 sm:py-10">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-brand-orange/10 text-brand-orange">
          <Info className="size-5" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">About Us</h1>
          <p className="text-sm text-muted-foreground">
            Why ExamMitra exists.
          </p>
        </div>
      </div>

      <div className="mt-6 max-w-2xl space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          ExamMitra is a simple, student-first portal for tracking Indian
          government job updates. We bring latest jobs, admit cards, results,
          answer keys, syllabus and admissions together in one clean place, so
          you spend less time searching and more time preparing.
        </p>
        <p>
          Every post is organised with the details that matter most: important
          dates, application fees, age limits, vacancies and official links.
          You can also save the posts you care about right in your browser,
          without creating an account.
        </p>
        <p>
          We are an independent information portal built for students, by
          students, and we are not affiliated with any government body.
        </p>
      </div>
    </div>
  )
}
