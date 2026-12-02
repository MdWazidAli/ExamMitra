export type NewsCategory =
  | "top"
  | "exam-jobs"
  | "politics"
  | "sports"
  | "finance"
  | "entertainment"
  | "tech-world"

export type NewsLang = "hi" | "en"

export type NewsItem = {
  id: string
  title: string
  summary: string
  source: string
  url: string
  image?: string
  publishedAt: string
  category: NewsCategory
  lang: NewsLang
}

export type NewsBundle = {
  hi: NewsItem[]
  en: NewsItem[]
}

export const NEWS_CATEGORIES: {
  key: NewsCategory
  label: string
  labelHi: string
}[] = [
  { key: "top", label: "All Trending", labelHi: "टॉप ट्रेंडिंग" },
  { key: "exam-jobs", label: "Exam & Jobs", labelHi: "परीक्षा व नौकरी" },
  { key: "politics", label: "Politics", labelHi: "राजनीति" },
  { key: "sports", label: "Cricket & Sports", labelHi: "क्रिकेट व खेल" },
  { key: "finance", label: "Finance", labelHi: "पैसा व बिज़नेस" },
  {
    key: "entertainment",
    label: "Entertainment & Celebs",
    labelHi: "मनोरंजन व सेलेब्स",
  },
  { key: "tech-world", label: "Tech & World", labelHi: "टेक व दुनिया" },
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

export const NEWS_CATEGORY_LABEL_HI: Record<NewsCategory, string> = {
  top: "टॉप ट्रेंडिंग",
  "exam-jobs": "परीक्षा व नौकरी",
  politics: "राजनीति",
  sports: "क्रिकेट व खेल",
  finance: "पैसा व बिज़नेस",
  entertainment: "मनोरंजन",
  "tech-world": "टेक व दुनिया",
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

export function categoryLabel(
  category: NewsCategory,
  lang: NewsLang
): string {
  return lang === "hi"
    ? NEWS_CATEGORY_LABEL_HI[category]
    : NEWS_CATEGORY_LABEL[category]
}

export function isNewsCategory(value: string): value is NewsCategory {
  return NEWS_CATEGORIES.some((category) => category.key === value)
}

export function isNewsLang(value: string): value is NewsLang {
  return value === "hi" || value === "en"
}
