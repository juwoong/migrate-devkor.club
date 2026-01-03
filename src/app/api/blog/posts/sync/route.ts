import { NextRequest, NextResponse } from 'next/server'
import { synchronizeWeeklyILearned } from '@/lib/services/blog'
import type { SyncRequest } from '@/types/blog'

/**
 * API Key 검증
 */
function validateApiKey(request: NextRequest): boolean {
  const apiKey = request.headers.get('x-api-key')
  return apiKey === process.env.API_SECRET_KEY
}

/**
 * POST /api/blog/posts/sync - Weekly I Learned 동기화
 *
 * Request body:
 * {
 *   startDate: "2024-01-01",  // 이 날짜 이후 수정된 게시물만 동기화
 *   type: "WEEKLY_I_LEARNED"
 * }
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

    const body: SyncRequest = await request.json()

    // 필수 필드 검증
    if (!body.startDate) {
      return NextResponse.json(
        {
          data: null,
          message: 'startDate is required (format: YYYY-MM-DD)',
          status: 400,
        },
        { status: 400 }
      )
    }

    if (!body.type) {
      return NextResponse.json(
        {
          data: null,
          message: 'type is required',
          status: 400,
        },
        { status: 400 }
      )
    }

    if (body.type !== 'WEEKLY_I_LEARNED') {
      return NextResponse.json(
        {
          data: null,
          message: 'Invalid type. Only WEEKLY_I_LEARNED is supported',
          status: 400,
        },
        { status: 400 }
      )
    }

    // 동기화 실행
    const posts = await synchronizeWeeklyILearned(body.startDate)

    return NextResponse.json({
      data: {
        syncedCount: posts.length,
        posts: posts.map(p => ({
          id: p.id,
          title: p.title,
          author: p.author,
          position: p.position,
        })),
      },
      message: `Successfully synced ${posts.length} posts`,
      status: 200,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error('Sync error:', error)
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
