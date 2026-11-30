import type { Metadata } from "next"

import { PostsDashboard } from "@/components/admin/posts-dashboard"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Posts",
}

export default function AdminPostsPage() {
  return <PostsDashboard />
}
