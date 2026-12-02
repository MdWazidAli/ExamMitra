import { cache } from "react"

import type { CategoryKey, Post } from "./types"

const REVALIDATE_SECONDS = 1200
const FEED_TIMEOUT_MS = 6000
const MAX_AGE_MS = 45 * 24 * 60 * 60 * 1000
const FUTURE_SKEW_MS = 12 * 60 * 60 * 1000
const PER_CATEGORY = 10

const USER_AGENT =
  "Mozilla/5.0 (compatible; ExamMitraJobBot/1.0; +https://examitra.in)"

type FeedConfig = {
  url: string
  category: CategoryKey
}

const QUERIES: Record<CategoryKey, string> = {
  "latest-jobs":
    "Sarkari Naukri OR Recruitment 2026 OR Vacancy Apply Online OR Bihar SSC OR BPSC",
  "admit-card":
    "Admit Card 2026 OR Exam City Slip Download OR BPSC Admit Card OR SSC Admit Card OR RRB Admit Card",
  result:
    "Exam Result 2026 OR Merit List OR Scorecard Declared OR BPSC Result OR SSC Result OR Board Result",
  "answer-key":
    "Answer Key 2026 OR Answer Key Download PDF OR SSC Answer Key OR BPSC Answer Key OR CTET Answer Key OR NTA Answer Key",
  syllabus:
    "Exam Syllabus 2026 OR Syllabus PDF OR Exam Pattern OR BPSC Syllabus OR BSSC Syllabus OR SSC Syllabus",
  admission:
    "Admission 2026 OR Online Form Admission OR Bihar Polytechnic Admission OR ITI Admission OR CUET Admission OR NEET Admission OR BCECEB",
}

const CATEGORY_ORDER: CategoryKey[] = [
  "latest-jobs",
  "admit-card",
  "result",
  "answer-key",
  "syllabus",
  "admission",
]

function googleNews(query: string, lang: "en" | "hi"): string {
  const params = new URLSearchParams({
    q: `${query} when:14d`,
    hl: lang === "hi" ? "hi" : "en-IN",
    gl: "IN",
    ceid: lang === "hi" ? "IN:hi" : "IN:en",
  })
  return `https://news.google.com/rss/search?${params.toString()}`
}

const FEEDS: FeedConfig[] = CATEGORY_ORDER.flatMap((category) => [
  { url: googleNews(QUERIES[category], "en"), category },
  { url: googleNews(QUERIES[category], "hi"), category },
])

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

const DEVANAGARI = /[\u0900-\u097F]/

const CONS: Record<string, string> = {
  क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "n",
  च: "ch", छ: "chh", ज: "j", झ: "jh", ञ: "n",
  ट: "t", ठ: "th", ड: "d", ढ: "dh", ण: "n",
  त: "t", थ: "th", द: "d", ध: "dh", न: "n",
  प: "p", फ: "ph", ब: "b", भ: "bh", म: "m",
  य: "y", र: "r", ल: "l", व: "v", श: "sh", ष: "sh", स: "s", ह: "h",
  क़: "q", ख़: "kh", ग़: "g", ज़: "z", ड़: "r", ढ़: "rh", फ़: "f", य़: "y",
}

const VOWEL: Record<string, string> = {
  अ: "a", आ: "aa", इ: "i", ई: "ee", उ: "u", ऊ: "oo",
  ऋ: "ri", ए: "e", ऐ: "ai", ओ: "o", औ: "au", ऑ: "o",
}

const MATRA: Record<string, string> = {
  "ा": "aa", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo", "ृ": "ri",
  "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "ॉ": "o", "ॅ": "e", "ॆ": "e",
}

const DIGITS: Record<string, string> = {
  "०": "0", "१": "1", "२": "2", "३": "3", "४": "4",
  "५": "5", "६": "6", "७": "7", "८": "8", "९": "9",
}

const VIRAMA = "\u094D"

function transliterate(input: string): string {
  const chars = Array.from(input)
  let out = ""
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i]
    if (CONS[ch]) {
      out += CONS[ch]
      const next = chars[i + 1]
      if (next === VIRAMA) {
        i += 1
        continue
      }
      if (next && MATRA[next]) {
        out += MATRA[next]
        i += 1
        continue
      }
      out += "a"
      continue
    }
    if (VOWEL[ch]) {
      out += VOWEL[ch]
      continue
    }
    if (MATRA[ch]) {
      out += MATRA[ch]
      continue
    }
    if (ch === "ं" || ch === "ँ") {
      out += "n"
      continue
    }
    if (ch === "ः") {
      out += "h"
      continue
    }
    if (DIGITS[ch]) {
      out += DIGITS[ch]
      continue
    }
    if (ch === "।") {
      out += "."
      continue
    }
    out += ch
  }
  return out.replace(/\s+/g, " ").trim()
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
    .slice(0, 80)
}

function hashId(value: string): string {
  let hash = 5381
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 33) ^ value.charCodeAt(i)
  }
  return `auto_${(hash >>> 0).toString(36)}`
}

function toDisplayTitle(title: string): string {
  return DEVANAGARI.test(title) ? transliterate(title) : title
}

function inferState(title: string): string {
  const t = title.toLowerCase()
  if (/\b(bihar|bpsc|bssc|bseb|bseab|patna|bihar board)\b/.test(t)) return "Bihar"
  if (/\b(up|uttar pradesh|uppsc|upsssc)\b/.test(t)) return "Uttar Pradesh"
  if (/\b(mp|madhya pradesh|mppsc)\b/.test(t)) return "Madhya Pradesh"
  if (/\b(rajasthan|rpsc|rssb)\b/.test(t)) return "Rajasthan"
  if (/\b(maharashtra|mpsc)\b/.test(t)) return "Maharashtra"
  return "All India"
}

const QUALIFICATION_RULES: { pattern: RegExp; value: string }[] = [
  { pattern: /\b(10th|matric|high school)\b/i, value: "10th" },
  { pattern: /\b(12th|intermediate|higher secondary)\b/i, value: "12th" },
  { pattern: /\b(iti)\b/i, value: "ITI" },
  { pattern: /\b(diploma|polytechnic)\b/i, value: "Diploma" },
  { pattern: /\b(b\.?tech|bachelor of engineering|be\/btech)\b/i, value: "B.Tech" },
  { pattern: /\b(post graduate|pg|master'?s|m\.?a\b|m\.?sc)\b/i, value: "Post Graduate" },
  { pattern: /\b(b\.?ed)\b/i, value: "B.Ed" },
  { pattern: /\b(mbbs|neet)\b/i, value: "MBBS" },
  { pattern: /\b(graduate|graduation|bachelor|any degree)\b/i, value: "Graduate" },
]

function inferQualifications(title: string): string[] {
  const found: string[] = []
  for (const rule of QUALIFICATION_RULES) {
    if (rule.pattern.test(title) && !found.includes(rule.value)) {
      found.push(rule.value)
    }
  }
  return found.slice(0, 3)
}

type RawJob = {
  id: string
  title: string
  summary: string
  source: string
  url: string
  publishedAt: string
  category: CategoryKey
}

function parseFeed(xml: string, feed: FeedConfig): RawJob[] {
  const blocks = [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].map(
    (match) => match[1]
  )
  const now = Date.now()
  const items: RawJob[] = []

  for (const block of blocks.slice(0, 25)) {
    const rawTitle = extractTag(block, "title")
    const link = extractLink(block)
    const rawDate = extractTag(block, "pubDate") || extractTag(block, "published")
    if (!rawTitle || !link) continue

    const published = new Date(rawDate)
    const time = published.getTime()
    if (Number.isNaN(time)) continue
    const age = now - time
    if (age > MAX_AGE_MS || age < -FUTURE_SKEW_MS) continue

    let source = cleanText(extractTag(block, "source")) || ""
    let title = cleanText(rawTitle)

    if (source && title.toLowerCase().endsWith(` - ${source.toLowerCase()}`)) {
      title = title.slice(0, title.length - (source.length + 3)).trim()
    } else {
      const suffix = title.match(/\s-\s([^-]{2,40})$/)
      if (suffix && suffix.index !== undefined) {
        source = suffix[1].trim()
        title = title.slice(0, suffix.index).trim()
      }
    }
    if (!source) source = "News"
    if (!title) continue

    const summary = cleanText(extractTag(block, "description"))
      .replace(/^[\s\-–—|:·]+/, "")
      .trim()

    items.push({
      id: hashId(`${link}|${title}`),
      title: toDisplayTitle(title),
      summary: summary ? truncate(summary, 180) : "",
      source,
      url: link,
      publishedAt: published.toISOString(),
      category: feed.category,
    })
  }

  return items
}

async function fetchFeed(feed: FeedConfig): Promise<RawJob[]> {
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

function toPost(item: RawJob): Post {
  return {
    id: item.id,
    slug: item.id,
    title: item.title,
    category: item.category,
    organization: item.source,
    state: inferState(item.title),
    qualifications: inferQualifications(item.title),
    postDate: item.publishedAt,
    summary: item.summary || undefined,
    dates: [],
    fees: [],
    ageLimit: [],
    vacancies: [],
    links: [{ label: "Read Details", url: item.url, kind: "official" }],
    createdAt: item.publishedAt,
    updatedAt: item.publishedAt,
    externalUrl: item.url,
    source: item.source,
  }
}

async function collect(): Promise<Post[]> {
  const results = await Promise.allSettled(FEEDS.map((feed) => fetchFeed(feed)))

  const perCategory = new Map<CategoryKey, RawJob[]>()
  for (const result of results) {
    if (result.status !== "fulfilled") continue
    for (const item of result.value) {
      const list = perCategory.get(item.category) ?? []
      list.push(item)
      perCategory.set(item.category, list)
    }
  }

  const posts: Post[] = []
  const seen = new Set<string>()

  for (const category of CATEGORY_ORDER) {
    const list = perCategory.get(category) ?? []
    list.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))

    let kept = 0
    for (const item of list) {
      if (kept >= PER_CATEGORY) break
      const key = titleKey(item.title)
      if (!key || seen.has(key)) continue
      seen.add(key)
      posts.push(toPost(item))
      kept += 1
    }
  }

  return posts
}

export const getAutoPosts = cache(async (): Promise<Post[]> => collect())

export async function getAutoPostsByCategory(
  category: CategoryKey
): Promise<Post[]> {
  const posts = await getAutoPosts()
  return posts.filter((post) => post.category === category)
}
