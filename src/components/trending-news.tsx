import { getNews } from "@/lib/news-feed"
import { NewsPreview } from "@/components/news-preview"

export async function TrendingNews({ limit = 8 }: { limit?: number }) {
  const items = await getNews()
  return <NewsPreview items={items} limit={limit} />
}
