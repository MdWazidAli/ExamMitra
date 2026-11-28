import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { isAdmin } from "@/lib/auth"
import { getAiConfig } from "@/lib/ai/autofill"
import { AdminHeader } from "@/components/admin/admin-header"
import { PostForm } from "@/components/admin/post-form"
import { Button } from "@/components/ui/button"

export const dynamic = "force-dynamic"

export default async function NewPostPage() {
  if (!(await isAdmin())) redirect("/admin")

  return (
    <div>
      <AdminHeader
        title="Create Post"
        subtitle="Add a new job, admit card, result or update."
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
        <PostForm aiConfigured={Boolean(getAiConfig())} />
      </div>
    </div>
  )
}
