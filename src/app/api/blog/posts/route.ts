import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { createPost } from '@/lib/services/blog'
import type { CreatePostRequest } from '@/types/blog'

/**
 * API Key 검증
 */
function validateApiKey(request: NextRequest): boolean {
  const apiKey = request.headers.get('x-api-key')
  return apiKey === process.env.API_SECRET_KEY
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1', 10)
    const size = parseInt(searchParams.get('size') || '10', 10)
    const position = searchParams.get('position')
    const tagsParam = searchParams.get('tags')
    const sortBy = searchParams.get('sortBy') || 'createdAt'

    // Parse tags (comma-separated or multiple params)
    let tags: string[] = []
    if (tagsParam) {
      tags = tagsParam.split(',').filter(Boolean)
    }

    // Build query
    let query = supabaseAdmin
      .from('posts')
      .select('*', { count: 'exact' })
      .is('deletedAt', null)

    // Apply position filter
    if (position) {
      query = query.eq('position', position)
    }

    // Apply tags filter (any of the tags)
    if (tags.length > 0) {
      query = query.overlaps('tags', tags)
    }

    // Apply sorting
    const sortColumn = sortBy === 'viewCount' ? 'viewCount' : 'createdAt'
    query = query.order(sortColumn, { ascending: false })

    // Apply pagination
    const from = (page - 1) * size
    const to = from + size - 1
    query = query.range(from, to)

    const { data, error, count } = await query

    if (error) {
      throw error
    }

    const items = (data || []).map(post => ({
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
    }))

    return NextResponse.json({
      data: {
        items,
        total: count || 0,
        page,
        size,
      },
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
 * POST /api/blog/posts - 게시물 생성
 */
export async function POST(request: NextRequest) {
  try {
    // API Key 검증
    if (!validateApiKey(request)) {
      return NextResponse.json(
        { data: null, message: 'Unauthorized', status: 401 },
        { status: 401 }
      )
    }

    const body: CreatePostRequest = await request.json()

    // 필수 필드 검증
    if (!body.title || !body.content || !body.author || !body.position) {
      return NextResponse.json(
        {
          data: null,
          message: 'Missing required fields: title, content, author, position',
          status: 400,
        },
        { status: 400 }
      )
    }

    const post = await createPost(body)

    return NextResponse.json(
      {
        data: post,
        message: 'success',
        status: 201,
      },
      { status: 201 }
    )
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
