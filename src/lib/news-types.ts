export type NewsCategory =
  | "top"
  | "exam-jobs"
  | "politics"
  | "sports"
  | "finance"
  | "entertainment"
  | "tech-world"

export type NewsItem = {
  id: string
  title: string
  titleHinglish: string
  summary: string
  summaryHinglish: string
  source: string
  url: string
  image?: string
  publishedAt: string
  category: NewsCategory
}

export type NewsLang = "hinglish" | "english"

export const NEWS_CATEGORIES: {
  key: NewsCategory
  label: string
  hinglishLabel: string
}[] = [
  { key: "top", label: "All Trending", hinglishLabel: "Top Trending" },
  { key: "exam-jobs", label: "Exam & Jobs", hinglishLabel: "Exam & Naukri" },
  { key: "politics", label: "Politics", hinglishLabel: "Rajneeti" },
  { key: "sports", label: "Cricket & Sports", hinglishLabel: "Cricket & Sports" },
  { key: "finance", label: "Finance", hinglishLabel: "Paisa & Business" },
  {
    key: "entertainment",
    label: "Entertainment & Celebs",
    hinglishLabel: "Filmy & Celebs",
  },
  { key: "tech-world", label: "Tech & World", hinglishLabel: "Tech & Duniya" },
]

export const NEWS_CATEGORY_LABEL: Record<NewsCategory, string> = {
  top: "Top Trending",
  "exam-jobs": "Exam & Jobs",
  politics: "Politics",
  sports: "Cricket & Sports",
  finance: "Finance",
  entertainment: "Entertainment",
  "tech-world": "Tech & World",
}

export const NEWS_CATEGORY_BADGE: Record<NewsCategory, string> = {
  top: "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  "exam-jobs": "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  politics: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  sports:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  finance:
    "bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  entertainment:
    "bg-pink-50 text-pink-700 dark:bg-pink-500/15 dark:text-pink-300",
  "tech-world": "bg-cyan-50 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300",
}

export const NEWS_CATEGORY_GRADIENT: Record<NewsCategory, string> = {
  top: "from-rose-600 to-orange-500",
  "exam-jobs": "from-blue-900 to-blue-600",
  politics: "from-amber-700 to-orange-500",
  sports: "from-emerald-700 to-teal-500",
  finance: "from-violet-800 to-purple-500",
  entertainment: "from-pink-600 to-rose-400",
  "tech-world": "from-cyan-800 to-sky-500",
}

export function isNewsCategory(value: string): value is NewsCategory {
  return NEWS_CATEGORIES.some((category) => category.key === value)
}
