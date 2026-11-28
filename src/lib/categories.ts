import type { CategoryKey } from "./types"

export type CategoryConfig = {
  key: CategoryKey
  label: string
  shortLabel: string
  boxLabel: string
  href: string
  description: string
  icon: string
  headerClass: string
  softClass: string
  textClass: string
  dotClass: string
}

export const CATEGORIES: CategoryConfig[] = [
  {
    key: "latest-jobs",
    label: "Latest Jobs",
    shortLabel: "Jobs",
    boxLabel: "Latest Jobs",
    href: "/latest-jobs",
    description: "Fresh government job notifications across India",
    icon: "briefcase",
    headerClass: "bg-gradient-to-r from-blue-900 to-blue-700 text-white",
    softClass: "bg-blue-50 dark:bg-blue-950/40",
    textClass: "text-blue-800 dark:text-blue-300",
    dotClass: "bg-blue-700",
  },
  {
    key: "admit-card",
    label: "Admit Cards",
    shortLabel: "Admit Card",
    boxLabel: "Admit Cards",
    href: "/admit-card",
    description: "Download hall tickets and exam call letters",
    icon: "ticket",
    headerClass: "bg-gradient-to-r from-violet-800 to-violet-600 text-white",
    softClass: "bg-violet-50 dark:bg-violet-950/40",
    textClass: "text-violet-800 dark:text-violet-300",
    dotClass: "bg-violet-700",
  },
  {
    key: "result",
    label: "Results",
    shortLabel: "Result",
    boxLabel: "Results",
    href: "/result",
    description: "Check latest exam results and merit lists",
    icon: "trophy",
    headerClass: "bg-gradient-to-r from-emerald-800 to-emerald-600 text-white",
    softClass: "bg-emerald-50 dark:bg-emerald-950/40",
    textClass: "text-emerald-800 dark:text-emerald-300",
    dotClass: "bg-emerald-700",
  },
  {
    key: "answer-key",
    label: "Answer Keys",
    shortLabel: "Answer Key",
    boxLabel: "Answer Keys",
    href: "/answer-key",
    description: "Official answer keys and response sheets",
    icon: "key",
    headerClass: "bg-gradient-to-r from-amber-700 to-amber-500 text-white",
    softClass: "bg-amber-50 dark:bg-amber-950/40",
    textClass: "text-amber-800 dark:text-amber-300",
    dotClass: "bg-amber-600",
  },
  {
    key: "syllabus",
    label: "Syllabus & Exam Pattern",
    shortLabel: "Syllabus",
    boxLabel: "Syllabus",
    href: "/syllabus",
    description: "Detailed syllabus and exam patterns",
    icon: "book",
    headerClass: "bg-gradient-to-r from-cyan-800 to-cyan-600 text-white",
    softClass: "bg-cyan-50 dark:bg-cyan-950/40",
    textClass: "text-cyan-800 dark:text-cyan-300",
    dotClass: "bg-cyan-700",
  },
  {
    key: "admission",
    label: "Admissions & Scholarships",
    shortLabel: "Admission",
    boxLabel: "Admissions",
    href: "/admission",
    description: "Entrance admissions, counselling and scholarships",
    icon: "graduation",
    headerClass: "bg-gradient-to-r from-rose-800 to-rose-600 text-white",
    softClass: "bg-rose-50 dark:bg-rose-950/40",
    textClass: "text-rose-800 dark:text-rose-300",
    dotClass: "bg-rose-700",
  },
]

export const CATEGORY_MAP: Record<CategoryKey, CategoryConfig> = Object.fromEntries(
  CATEGORIES.map((c) => [c.key, c])
) as Record<CategoryKey, CategoryConfig>

export function isCategoryKey(value: string): value is CategoryKey {
  return CATEGORIES.some((c) => c.key === value)
}

export const QUALIFICATIONS = [
  "10th",
  "12th",
  "ITI",
  "Diploma",
  "Graduate",
  "B.Tech",
  "Post Graduate",
  "B.Ed",
  "MBBS",
] as const

export const STATES = [
  "Central",
  "All India",
  "Bihar",
  "Uttar Pradesh",
  "Maharashtra",
  "Rajasthan",
  "Madhya Pradesh",
  "West Bengal",
  "Tamil Nadu",
  "Punjab",
  "Haryana",
  "Gujarat",
] as const

export const QUICK_FILTERS = [
  { label: "SSC", query: "SSC" },
  { label: "UPSC", query: "UPSC" },
  { label: "Railways", query: "Railway" },
  { label: "Banking", query: "Bank" },
  { label: "State Police", query: "Police" },
  { label: "Teaching", query: "Teacher" },
] as const
