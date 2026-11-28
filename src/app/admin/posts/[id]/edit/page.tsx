import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { isAdmin } from "@/lib/auth"
import { getPostById } from "@/lib/store"
import { AdminHeader } from "@/components/admin/admin-header"
import { PostForm } from "@/components/admin/post-form"
import { Button } from "@/components/ui/button"

export const dynamic = "force-dynamic"

type Props = { params: Promise<{ id: string }> }

export default async function EditPostPage({ params }: Props) {
  if (!(await isAdmin())) redirect("/admin")

  const { id } = await params
  const post = await getPostById(id)
  if (!post) notFound()

  return (
    <div>
      <AdminHeader
        title="Edit Post"
        subtitle={post.title}
        action={
          <Button asChild variant="outline" size="sm">
            <Link href="/admin">
              <ArrowLeft className="size-4" />
              Back
            </Link>
          </Button>
        }
      />
      <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6">
        <PostForm post={post} />
      </div>
    </div>
  )
}
