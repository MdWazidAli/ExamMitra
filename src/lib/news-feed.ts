import { cache } from "react"

import { toHinglish } from "./hinglish"
import type { NewsCategory, NewsItem } from "./news-types"

export type { NewsCategory, NewsItem } from "./news-types"
export { NEWS_CATEGORIES, isNewsCategory } from "./news-types"

const REVALIDATE_SECONDS = 900
const FEED_TIMEOUT_MS = 6000
const MAX_AGE_MS = 3 * 24 * 60 * 60 * 1000
const FUTURE_SKEW_MS = 12 * 60 * 60 * 1000
const MAX_PER_CATEGORY = 14
const DEFAULT_LIMIT = 100

const USER_AGENT =
  "Mozilla/5.0 (compatible; ExamMitraNewsBot/1.0; +https://examitra.in)"

type FeedConfig = {
  url: string
  category: NewsCategory
  source?: string
}

const CATEGORY_QUERIES: Record<
  NewsCategory,
  { en: string; hi: string; when: string }
> = {
  top: {
    en: "breaking news India OR viral news India",
    hi: "ब्रेकिंग न्यूज़ भारत OR वायरल खबर",
    when: "when:1d",
  },
  "exam-jobs": {
    en: "Sarkari Naukri OR BPSC OR SSC OR government exam result",
    hi: "सरकारी नौकरी OR बीपीएससी OR एसएससी OR परीक्षा परिणाम",
    when: "when:7d",
  },
  politics: {
    en: "India politics OR Bihar politics news",
    hi: "भारत राजनीति OR बिहार राजनीति",
    when: "when:1d",
  },
  sports: {
    en: "cricket India OR IPL OR Team India OR sports",
    hi: "क्रिकेट OR आईपीएल OR भारतीय टीम OR खेल",
    when: "when:1d",
  },
  finance: {
    en: "stock market India OR gold rate OR silver rate OR personal finance",
    hi: "शेयर बाजार OR सोने का भाव OR चांदी का भाव OR पर्सनल फाइनेंस",
    when: "when:1d",
  },
  entertainment: {
    en: "Bollywood OR celebrity news OR lifestyle India",
    hi: "बॉलीवुड OR सेलेब्रिटी खबरें OR लाइफस्टाइल",
    when: "when:1d",
  },
  "tech-world": {
    en: "technology OR artificial intelligence OR mobile launch OR world news",
    hi: "टेक्नोलॉजी OR एआई OR मोबाइल लॉन्च OR विश्व समाचार",
    when: "when:1d",
  },
}

function googleNews(query: string, lang: "en" | "hi", when: string): string {
  const params = new URLSearchParams({
    q: `${query} ${when}`,
    hl: lang === "hi" ? "hi" : "en-IN",
    gl: "IN",
    ceid: lang === "hi" ? "IN:hi" : "IN:en",
  })
  return `https://news.google.com/rss/search?${params.toString()}`
}

const FEEDS: FeedConfig[] = (
  Object.keys(CATEGORY_QUERIES) as NewsCategory[]
).flatMap((category) => {
  const query = CATEGORY_QUERIES[category]
  return [
    { url: googleNews(query.en, "en", query.when), category },
    { url: googleNews(query.hi, "hi", query.when), category },
  ]
})

FEEDS.push(
  {
    url: "https://timesofindia.indiatimes.com/rssfeeds/913168846.cms",
    category: "exam-jobs",
    source: "Times of India",
  },
  {
    url: "https://www.freejobalert.com/feed/",
    category: "exam-jobs",
    source: "FreeJobAlert",
  },
  {
    url: "https://sarkariresult.com.cm/feed/",
    category: "exam-jobs",
    source: "Sarkari Result",
  },
  {
    url: "https://www.hindustantimes.com/feeds/rss/education/rssfeed.xml",
    category: "exam-jobs",
    source: "Hindustan Times",
  },
  {
    url: "https://www.thehindu.com/education/feeder/default.rss",
    category: "exam-jobs",
    source: "The Hindu",
  },
  {
    url: "https://www.livemint.com/rss/education",
    category: "finance",
    source: "Mint",
  },
  {
    url: "https://www.thehindu.com/news/national/feeder/default.rss",
    category: "politics",
    source: "The Hindu",
  },
  {
    url: "https://www.livemint.com/rss/politics",
    category: "politics",
    source: "Mint",
  },
  {
    url: "https://www.thehindu.com/sport/feeder/default.rss",
    category: "sports",
    source: "The Hindu",
  },
  {
    url: "https://www.livemint.com/rss/sports",
    category: "sports",
    source: "Mint",
  },
  {
    url: "https://www.thehindu.com/business/feeder/default.rss",
    category: "finance",
    source: "The Hindu",
  },
  {
    url: "https://www.thehindu.com/entertainment/feeder/default.rss",
    category: "entertainment",
    source: "The Hindu",
  },
  {
    url: "https://www.thehindu.com/sci-tech/feeder/default.rss",
    category: "tech-world",
    source: "The Hindu",
  },
  {
    url: "https://www.livemint.com/rss/technology",
    category: "tech-world",
    source: "Mint",
  }
)

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ndash: "–",
  mdash: "—",
  rsquo: "’",
  lsquo: "‘",
  ldquo: "“",
  rdquo: "”",
  hellip: "…",
  bull: "•",
}

function decodeEntities(value: string): string {
  return value.replace(/&(#x?[0-9a-f]+|[a-z][a-z0-9]+);/gi, (full, entity) => {
    if (entity[0] === "#") {
      const hex = entity[1]?.toLowerCase() === "x"
      const code = hex
        ? Number.parseInt(entity.slice(2), 16)
        : Number.parseInt(entity.slice(1), 10)
      if (Number.isFinite(code) && code > 0 && code <= 0x10ffff) {
        try {
          return String.fromCodePoint(code)
        } catch {
          return full
        }
      }
      return full
    }
    return NAMED_ENTITIES[entity.toLowerCase()] ?? full
  })
}

function unwrapCdata(value: string): string {
  const match = value.match(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/)
  return match ? match[1] : value
}

function cleanText(value: string): string {
  let text = unwrapCdata(value)
  text = decodeEntities(text)
  text = text.replace(/<!\[CDATA\[|\]\]>/g, " ")
  text = text.replace(/<script[\s\S]*?<\/script>/gi, " ")
  text = text.replace(/<style[\s\S]*?<\/style>/gi, " ")
  text = text.replace(/<[^>]+>/g, " ")
  text = decodeEntities(text)
  return text.replace(/\s+/g, " ").trim()
}

function extractTag(block: string, tag: string): string {
  const match = block.match(
    new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i")
  )
  return match ? unwrapCdata(match[1]).trim() : ""
}

function extractLink(block: string): string {
  const text = extractTag(block, "link")
  if (text && !text.startsWith("<")) return cleanText(text)
  const attr = block.match(/<link\b[^>]*\bhref=["']([^"']+)["'][^>]*>/i)
  return attr ? decodeEntities(attr[1]).trim() : ""
}

function extractImage(block: string): string {
  const patterns = [
    /<media:content\b[^>]*\burl=["']([^"']+)["']/i,
    /<media:thumbnail\b[^>]*\burl=["']([^"']+)["']/i,
    /<enclosure\b[^>]*\burl=["']([^"']+)["'][^>]*\btype=["']image[^"']*["']/i,
    /<enclosure\b[^>]*\btype=["']image[^"']*["'][^>]*\burl=["']([^"']+)["']/i,
    /<img\b[^>]*\bsrc=["']([^"']+)["']/i,
  ]
  for (const pattern of patterns) {
    const match = block.match(pattern)
    if (match) {
      const url = decodeEntities(match[1]).trim()
      if (/^https?:\/\//i.test(url)) return url
    }
  }
  return ""
}

function truncate(value: string, max: number): string {
  if (value.length <= max) return value
  const cut = value.slice(0, max)
  const lastSpace = cut.lastIndexOf(" ")
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trim()}…`
}

function titleKey(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097F]+/g, "")
    .slice(0, 90)
}

function hashId(value: string): string {
  let hash = 5381
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 33) ^ value.charCodeAt(i)
  }
  return `n_${(hash >>> 0).toString(36)}`
}

type RawItem = {
  id: string
  title: string
  summary: string
  source: string
  url: string
  image?: string
  publishedAt: string
  category: NewsCategory
}

function parseFeed(xml: string, feed: FeedConfig): RawItem[] {
  const blocks = [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].map(
    (match) => match[1]
  )

  if (blocks.length === 0) {
    blocks.push(
      ...[...xml.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/gi)].map(
        (match) => match[1]
      )
    )
  }

  const now = Date.now()
  const items: RawItem[] = []

  for (const block of blocks.slice(0, 40)) {
    const rawTitle = extractTag(block, "title")
    const link = extractLink(block)
    const rawDate =
      extractTag(block, "pubDate") ||
      extractTag(block, "published") ||
      extractTag(block, "updated") ||
      extractTag(block, "dc:date")

    if (!rawTitle || !link) continue

    const published = new Date(rawDate)
    const time = published.getTime()
    if (Number.isNaN(time)) continue
    const age = now - time
    if (age > MAX_AGE_MS || age < -FUTURE_SKEW_MS) continue

    let source = cleanText(extractTag(block, "source")) || feed.source || ""
    let title = cleanText(rawTitle)

    if (source && title.toLowerCase().endsWith(` - ${source.toLowerCase()}`)) {
      title = title.slice(0, title.length - (source.length + 3)).trim()
    } else if (!feed.source) {
      const suffix = title.match(/\s-\s([^-]{2,40})$/)
      if (suffix && suffix.index !== undefined) {
        source = suffix[1].trim()
        title = title.slice(0, suffix.index).trim()
      }
    }
    if (!source) source = "News"
    if (!title) continue

    const rawSummary =
      extractTag(block, "description") ||
      extractTag(block, "summary") ||
      extractTag(block, "content")
    let summary = cleanText(rawSummary)

    if (summary) {
      const norm = (value: string) =>
        value.toLowerCase().replace(/\s+/g, " ").trim()
      if (source && norm(summary).endsWith(norm(source))) {
        summary = summary.slice(0, summary.length - source.length)
      }
      if (norm(summary).startsWith(norm(title))) {
        summary = summary.slice(title.length)
      }
      summary = summary
        .replace(/^[\s\-–—|:·]+/, "")
        .replace(/The post .+? appeared first on .+?\.?$/i, "")
        .trim()
      if (summary.length < 20) summary = ""
    }

    items.push({
      id: hashId(`${link}|${title}`),
      title,
      summary: summary ? truncate(summary, 200) : "",
      source,
      url: link,
      image: extractImage(block) || undefined,
      publishedAt: published.toISOString(),
      category: feed.category,
    })
  }

  return items
}

async function fetchFeed(feed: FeedConfig): Promise<RawItem[]> {
  try {
    const response = await fetch(feed.url, {
      headers: {
        "user-agent": USER_AGENT,
        accept: "application/rss+xml, application/xml, text/xml, */*",
      },
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(FEED_TIMEOUT_MS),
    })
    if (!response.ok) return []
    return parseFeed(await response.text(), feed)
  } catch {
    return []
  }
}

async function collect(): Promise<NewsItem[]> {
  const results = await Promise.allSettled(FEEDS.map((feed) => fetchFeed(feed)))

  const perCategory = new Map<NewsCategory, RawItem[]>()
  for (const result of results) {
    if (result.status !== "fulfilled") continue
    for (const item of result.value) {
      const list = perCategory.get(item.category) ?? []
      list.push(item)
      perCategory.set(item.category, list)
    }
  }

  const newestFirst = (a: RawItem, b: RawItem) =>
    Date.parse(b.publishedAt) - Date.parse(a.publishedAt)

  const byKey = new Map<string, RawItem>()

  for (const list of perCategory.values()) {
    list.sort(newestFirst)
    let kept = 0
    for (const item of list) {
      if (kept >= MAX_PER_CATEGORY) break
      const key = titleKey(item.title)
      if (!key) continue
      const existing = byKey.get(key)
      if (existing) {
        if (existing.category === "top" && item.category !== "top") {
          byKey.set(key, item)
        }
        continue
      }
      byKey.set(key, item)
      kept += 1
    }
  }

  const items = [...byKey.values()].sort(newestFirst).slice(0, DEFAULT_LIMIT)

  const hinglish = await toHinglish(
    items.map((item) => ({
      id: item.id,
      title: item.title,
      summary: item.summary,
    }))
  )

  return items.map((item) => {
    const translated = hinglish.get(item.id)
    return {
      ...item,
      titleHinglish: translated?.title || item.title,
      summaryHinglish: translated?.summary || item.summary,
    }
  })
}

export const getNews = cache(async (): Promise<NewsItem[]> => collect())

export async function getNewsFor(
  category: NewsCategory | "all",
  limit: number
): Promise<NewsItem[]> {
  const items = await getNews()
  const filtered =
    category === "all"
      ? items
      : items.filter((item) => item.category === category)
  return filtered.slice(0, limit)
}
