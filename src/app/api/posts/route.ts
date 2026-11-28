import { NextResponse } from "next/server"
import { isAdmin } from "@/lib/auth"
import { createPost, getAllPosts } from "@/lib/store"
import type { PostInput } from "@/lib/types"

export async function GET() {
  const posts = await getAllPosts()
  return NextResponse.json({ posts })
}

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = (await request.json()) as PostInput
    const post = await createPost(body)
    return NextResponse.json({ post }, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not create post" },
      { status: 400 }
    )
  }
}
