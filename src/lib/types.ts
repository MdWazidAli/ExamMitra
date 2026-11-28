export type CategoryKey =
  | "latest-jobs"
  | "admit-card"
  | "result"
  | "answer-key"
  | "syllabus"
  | "admission"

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
  createdAt: string
  updatedAt: string
}

export type PostInput = Omit<Post, "id" | "createdAt" | "updatedAt"> & {
  id?: string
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
}
