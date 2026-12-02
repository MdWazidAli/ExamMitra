export type CategoryKey =
  | "latest-jobs"
  | "admit-card"
  | "result"
  | "answer-key"
  | "syllabus"
  | "admission"

export type PostLang = "hi" | "en"

export type LinkKind =
  | "apply"
  | "notification"
  | "admit-card"
  | "result"
  | "answer-key"
  | "official"
  | "other"

export type TableRow = {
  label: string
  value: string
}

export type FeeRow = {
  category: string
  amount: string
}

export type VacancyRow = {
  postName: string
  total: string
  qualification: string
}

export type PostLink = {
  label: string
  url: string
  kind: LinkKind
}

export type Post = {
  id: string
  slug: string
  title: string
  category: CategoryKey
  organization: string
  state: string
  qualifications: string[]
  postDate: string
  lastDate?: string
  summary?: string
  dates: TableRow[]
  fees: FeeRow[]
  ageLimit: TableRow[]
  vacancies: VacancyRow[]
  links: PostLink[]
  ageMin?: number
  ageMax?: number
  externalUrl?: string
  source?: string
  lang?: PostLang
  createdAt: string
  updatedAt: string
}

export type PostInput = Omit<
  Post,
  "id" | "createdAt" | "updatedAt" | "externalUrl" | "source"
> & {
  id?: string
}

export type SiteSettings = {
  whatsappUrl: string
  telegramUrl: string
  adsenseClient: string
  adsenseSlot: string
  adsEnabled: boolean
}

export type AffiliateLink = {
  id: string
  title: string
  url: string
  description: string
  badge: string
  active: boolean
  position: number
}

export type AffiliateLinkInput = Omit<AffiliateLink, "position"> & {
  position?: number
}

export type SearchItem = {
  id: string
  slug: string
  title: string
  organization: string
  category: CategoryKey
  state: string
  qualifications: string[]
  postDate: string
  lastDate?: string
  ageMin?: number
  ageMax?: number
  externalUrl?: string
  source?: string
  lang?: PostLang
}
