import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { headers } from 'next/headers'
import { updatePost, deletePost } from '@/lib/services/blog'
import type { UpdatePostRequest } from '@/types/blog'

/**
 * API Key 검증
 */
function validateApiKey(request: NextRequest): boolean {
  const apiKey = request.headers.get('x-api-key')
  return apiKey === process.env.API_SECRET_KEY
}

// Simple in-memory cache for view count rate limiting
const viewCache = new Map<string, number>()
const VIEW_COOLDOWN = 60 * 60 * 1000 // 1 hour

function shouldIncreaseViewCount(clientIp: string, postId: string): boolean {
  const key = `${clientIp}:${postId}`
  const lastView = viewCache.get(key)
  const now = Date.now()

  if (!lastView || now - lastView > VIEW_COOLDOWN) {
    viewCache.set(key, now)
    return true
  }

  return false
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Get client IP for view count rate limiting
    const headersList = await headers()
    const clientIp =
      headersList.get('x-forwarded-for')?.split(',')[0] ||
      headersList.get('x-real-ip') ||
      'unknown'

    // Fetch the post
    const { data: post, error } = await supabaseAdmin
      .from('posts')
      .select('*')
      .eq('id', id)
      .is('deletedAt', null)
      .single()

    if (error || !post) {
      return NextResponse.json(
        {
          data: null,
          message: 'Post not found',
          status: 404,
        },
        { status: 404 }
      )
    }

    // Increment view count if cooldown has passed
    if (shouldIncreaseViewCount(clientIp, id)) {
      await supabaseAdmin
        .from('posts')
        .update({ viewCount: post.viewCount + 1 })
        .eq('id', id)

      post.viewCount += 1
    }

    const postResponse = {
      id: post.id,
      title: post.title,
      author: post.author,
      position: post.position,
      tags: post.tags,
      content: post.content,
      coverImageUrl: post.coverImageUrl,
      viewCount: post.viewCount,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
      token: post.token,
    }

    return NextResponse.json({
      data: postResponse,
      message: 'success',
      status: 200,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json(
      {
        data: null,
        message,
        status: 500,
      },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/blog/posts/[id] - 게시물 수정
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // API Key 검증
    if (!validateApiKey(request)) {
      return NextResponse.json(
        { data: null, message: 'Unauthorized', status: 401 },
        { status: 401 }
      )
    }

    const { id } = await params
    const body: UpdatePostRequest = await request.json()

    // 최소 하나의 필드가 있어야 함
    if (Object.keys(body).length === 0) {
      return NextResponse.json(
        {
          data: null,
          message: 'At least one field is required for update',
          status: 400,
        },
        { status: 400 }
      )
    }

    const post = await updatePost(id, body)

    return NextResponse.json({
      data: post,
      message: 'success',
      status: 200,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    const status = message.includes('not found') ? 404 : 500
    return NextResponse.json(
      {
        data: null,
        message,
        status,
      },
      { status }
    )
  }
}

/**
 * DELETE /api/blog/posts/[id] - 게시물 삭제 (soft delete)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // API Key 검증
    if (!validateApiKey(request)) {
      return NextResponse.json(
        { data: null, message: 'Unauthorized', status: 401 },
        { status: 401 }
      )
    }

    const { id } = await params
    await deletePost(id)

    return NextResponse.json({
      data: null,
      message: 'Post deleted successfully',
      status: 200,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json(
      {
        data: null,
        message,
        status: 500,
      },
      { status: 500 }
    )
  }
}
