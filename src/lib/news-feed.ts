import { cache } from "react"

import type {
  NewsBundle,
  NewsCategory,
  NewsItem,
  NewsLang,
} from "./news-types"

export type { NewsCategory, NewsItem, NewsLang, NewsBundle } from "./news-types"
export {
  NEWS_CATEGORIES,
  isNewsCategory,
  isNewsLang,
  categoryLabel,
} from "./news-types"

const REVALIDATE_SECONDS = 900
const FEED_TIMEOUT_MS = 6000
const OG_TIMEOUT_MS = 2500
const MAX_AGE_MS = 4 * 24 * 60 * 60 * 1000
const FUTURE_SKEW_MS = 12 * 60 * 60 * 1000
const MAX_PER_CATEGORY = 10
const OG_MAX_ITEMS = 64
const OG_CONCURRENCY = 8

const USER_AGENT =
  "Mozilla/5.0 (compatible; ExamMitraNewsBot/1.0; +https://examitra.in)"

type FeedConfig = {
  url: string
  category: NewsCategory
  lang: NewsLang
  source: string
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

function googleNews(query: string, lang: NewsLang, when: string): string {
  const params = new URLSearchParams({
    q: `${query} ${when}`,
    hl: lang === "hi" ? "hi" : "en-IN",
    gl: "IN",
    ceid: lang === "hi" ? "IN:hi" : "IN:en",
  })
  return `https://news.google.com/rss/search?${params.toString()}`
}

function googleFeeds(lang: NewsLang): FeedConfig[] {
  return (Object.keys(CATEGORY_QUERIES) as NewsCategory[]).map((category) => {
    const query = CATEGORY_QUERIES[category]
    return {
      url: googleNews(
        lang === "hi" ? query.hi : query.en,
        lang,
        query.when
      ),
      category,
      lang,
      source: "",
    }
  })
}

const HINDI_FEEDS: FeedConfig[] = [
  { url: "https://feeds.feedburner.com/ndtvkhabar-latest", category: "top", lang: "hi", source: "NDTV India" },
  { url: "https://www.amarujala.com/rss/breaking-news.xml", category: "top", lang: "hi", source: "Amar Ujala" },
  { url: "https://www.aajtak.in/rssfeeds/?id=home", category: "top", lang: "hi", source: "Aaj Tak" },

  { url: "https://www.amarujala.com/rss/jobs.xml", category: "exam-jobs", lang: "hi", source: "Amar Ujala" },
  { url: "https://www.amarujala.com/rss/education.xml", category: "exam-jobs", lang: "hi", source: "Amar Ujala" },
  { url: "https://www.abplive.com/education/feed", category: "exam-jobs", lang: "hi", source: "ABP Live" },

  { url: "https://www.amarujala.com/rss/india-news.xml", category: "politics", lang: "hi", source: "Amar Ujala" },
  { url: "https://www.amarujala.com/rss/bihar.xml", category: "politics", lang: "hi", source: "Amar Ujala" },
  { url: "https://www.abplive.com/india/feed", category: "politics", lang: "hi", source: "ABP Live" },

  { url: "https://www.amarujala.com/rss/sports.xml", category: "sports", lang: "hi", source: "Amar Ujala" },
  { url: "https://www.abplive.com/sports/feed", category: "sports", lang: "hi", source: "ABP Live" },

  { url: "https://www.amarujala.com/rss/business.xml", category: "finance", lang: "hi", source: "Amar Ujala" },
  { url: "https://www.abplive.com/business/feed", category: "finance", lang: "hi", source: "ABP Live" },

  { url: "https://www.amarujala.com/rss/entertainment.xml", category: "entertainment", lang: "hi", source: "Amar Ujala" },
  { url: "https://www.abplive.com/entertainment/feed", category: "entertainment", lang: "hi", source: "ABP Live" },

  { url: "https://www.amarujala.com/rss/technology.xml", category: "tech-world", lang: "hi", source: "Amar Ujala" },
  { url: "https://www.abplive.com/technology/feed", category: "tech-world", lang: "hi", source: "ABP Live" },
]

const ENGLISH_FEEDS: FeedConfig[] = [
  { url: "https://www.livemint.com/rss/news", category: "top", lang: "en", source: "Mint" },
  { url: "https://timesofindia.indiatimes.com/rssfeeds/913168846.cms", category: "top", lang: "en", source: "Times of India" },

  { url: "https://timesofindia.indiatimes.com/rssfeeds/913168846.cms", category: "exam-jobs", lang: "en", source: "Times of India" },
  { url: "https://www.hindustantimes.com/feeds/rss/education/rssfeed.xml", category: "exam-jobs", lang: "en", source: "Hindustan Times" },
  { url: "https://www.freejobalert.com/feed/", category: "exam-jobs", lang: "en", source: "FreeJobAlert" },
  { url: "https://sarkariresult.com.cm/feed/", category: "exam-jobs", lang: "en", source: "Sarkari Result" },

  { url: "https://www.thehindu.com/news/national/feeder/default.rss", category: "politics", lang: "en", source: "The Hindu" },
  { url: "https://www.livemint.com/rss/politics", category: "politics", lang: "en", source: "Mint" },

  { url: "https://www.thehindu.com/sport/feeder/default.rss", category: "sports", lang: "en", source: "The Hindu" },
  { url: "https://www.livemint.com/rss/sports", category: "sports", lang: "en", source: "Mint" },

  { url: "https://www.thehindu.com/business/feeder/default.rss", category: "finance", lang: "en", source: "The Hindu" },
  { url: "https://www.livemint.com/rss/markets", category: "finance", lang: "en", source: "Mint" },
  { url: "https://www.livemint.com/rss/money", category: "finance", lang: "en", source: "Mint" },

  { url: "https://www.thehindu.com/entertainment/feeder/default.rss", category: "entertainment", lang: "en", source: "The Hindu" },

  { url: "https://www.thehindu.com/sci-tech/feeder/default.rss", category: "tech-world", lang: "en", source: "The Hindu" },
  { url: "https://www.livemint.com/rss/technology", category: "tech-world", lang: "en", source: "Mint" },
]

const FEEDS: Record<NewsLang, FeedConfig[]> = {
  hi: [...HINDI_FEEDS, ...googleFeeds("hi")],
  en: [...ENGLISH_FEEDS, ...googleFeeds("en")],
}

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

const BAD_IMAGE = /(?:^data:|feedburner|doubleclick|google-analytics|pixel\.|1x1|spacer|blank\.(?:gif|png)|\.svg(?:$|\?))/i

function normalizeImageUrl(raw: string): string {
  let url = decodeEntities(raw).trim()
  url = url.replace(/^\/\//, "https://")
  if (!/^https?:\/\//i.test(url)) return ""
  if (BAD_IMAGE.test(url)) return ""
  return url
}

function extractImage(block: string): string {
  const decoded = decodeEntities(block)
  const haystacks = decoded === block ? [block] : [block, decoded]

  const patterns = [
    /<media:content\b[^>]*\burl=["']([^"']+)["']/i,
    /<media:thumbnail\b[^>]*\burl=["']([^"']+)["']/i,
    /<enclosure\b[^>]*\burl=["']([^"']+)["'][^>]*\btype=["']image[^"']*["']/i,
    /<enclosure\b[^>]*\btype=["']image[^"']*["'][^>]*\burl=["']([^"']+)["']/i,
    /<enclosure\b[^>]*\burl=["']([^"']+)["']/i,
    /<img\b[^>]*\bsrc=["']([^"']+)["']/i,
  ]

  for (const haystack of haystacks) {
    for (const pattern of patterns) {
      const match = haystack.match(pattern)
      if (!match) continue
      const url = normalizeImageUrl(match[1])
      if (url) return url
    }
  }
  return ""
}

const OG_PATTERNS = [
  /<meta[^>]+(?:property|name)=["']og:image(?::url)?["'][^>]*content=["']([^"']+)["']/i,
  /<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']og:image(?::url)?["']/i,
  /<meta[^>]+(?:property|name)=["']twitter:image(?::src)?["'][^>]*content=["']([^"']+)["']/i,
]

function extractOgImage(html: string): string {
  for (const pattern of OG_PATTERNS) {
    const match = html.match(pattern)
    if (!match) continue
    const url = normalizeImageUrl(match[1])
    if (url) return url
  }
  return ""
}

function truncate(value: string, max: number): string {
  if (value.length <= max) return value
  const cut = value.slice(0, max)
  const lastSpace = cut.lastIndexOf(" ")
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trim()}…`
}

const DEVANAGARI = /[\u0900-\u097F]/

function isUsableSummary(summary: string, lang: NewsLang): boolean {
  if (!summary) return false
  if (!summary.includes(" ")) return false
  if (/^[a-z0-9]+(?:-[a-z0-9]+){2,}$/i.test(summary)) return false
  if (/^https?:\/\//i.test(summary)) return false
  if (lang === "hi" && !DEVANAGARI.test(summary)) return false
  return summary.split(/\s+/).length >= 4
}

function titleKey(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097F]+/g, "")
    .slice(0, 80)
}

function hashId(value: string): string {
  let hash = 5381
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 33) ^ value.charCodeAt(i)
  }
  return `n_${(hash >>> 0).toString(36)}`
}

type RawItem = NewsItem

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
      extractTag(block, "dc:date") ||
      extractTag(block, "lastmod")

    if (!rawTitle || !link) continue

    const published = new Date(rawDate)
    const time = published.getTime()
    if (Number.isNaN(time)) continue
    const age = now - time
    if (age > MAX_AGE_MS || age < -FUTURE_SKEW_MS) continue

    let source = cleanText(extractTag(block, "source")) || feed.source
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
    if (!source) source = feed.lang === "hi" ? "समाचार" : "News"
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
      if (summary.length < 20 || !isUsableSummary(summary, feed.lang)) {
        summary = ""
      }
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
      lang: feed.lang,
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

async function fetchOgImage(url: string): Promise<string> {
  if (!/^https?:\/\//i.test(url) || /news\.google\.com/i.test(url)) return ""
  try {
    const response = await fetch(url, {
      headers: {
        "user-agent": USER_AGENT,
        accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(OG_TIMEOUT_MS),
    })
    if (!response.ok) return ""
    const contentType = response.headers.get("content-type") ?? ""
    if (contentType && !contentType.includes("html")) return ""
    const html = await response.text()
    return extractOgImage(html)
  } catch {
    return ""
  }
}

function isGoogleUrl(url: string): boolean {
  return /news\.google\.com/i.test(url)
}

async function enrichImages(items: NewsItem[]): Promise<NewsItem[]> {
  const targets = items
    .filter((item) => !item.image && !isGoogleUrl(item.url))
    .slice(0, OG_MAX_ITEMS)
  if (targets.length === 0) return items

  const found = new Map<string, string>()
  let cursor = 0

  async function worker() {
    while (cursor < targets.length) {
      const item = targets[cursor]
      cursor += 1
      const image = await fetchOgImage(item.url)
      if (image) found.set(item.id, image)
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(OG_CONCURRENCY, targets.length) }).map(() =>
      worker()
    )
  )

  if (found.size === 0) return items
  return items.map((item) =>
    item.image ? item : { ...item, image: found.get(item.id) }
  )
}

async function collect(lang: NewsLang): Promise<NewsItem[]> {
  const results = await Promise.allSettled(
    FEEDS[lang].map((feed) => fetchFeed(feed))
  )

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
    const direct = list
      .filter((item) => !isGoogleUrl(item.url))
      .sort(newestFirst)
    const aggregated = list
      .filter((item) => isGoogleUrl(item.url))
      .sort(newestFirst)

    let kept = 0
    for (const item of [...direct, ...aggregated]) {
      if (kept >= MAX_PER_CATEGORY) break
      const key = titleKey(item.title)
      if (!key) continue
      const existing = byKey.get(key)
      if (existing) {
        if (!existing.image && item.image) byKey.set(key, item)
        continue
      }
      byKey.set(key, item)
      kept += 1
    }
  }

  const items = [...byKey.values()].sort(newestFirst)
  return enrichImages(items)
}

export const getNews = cache(async (): Promise<NewsBundle> => {
  const [hi, en] = await Promise.all([collect("hi"), collect("en")])
  return { hi, en }
})

export async function getNewsFor(
  lang: NewsLang,
  category: NewsCategory | "all",
  limit: number
): Promise<NewsItem[]> {
  const bundle = await getNews()
  const items = bundle[lang]
  const filtered =
    category === "all"
      ? items
      : items.filter((item) => item.category === category)
  return filtered.slice(0, limit)
}
