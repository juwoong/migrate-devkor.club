import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'

/**
 * API Key 검증
 */
function validateApiKey(request: NextRequest): boolean {
  const apiKey = request.headers.get('x-api-key')
  return apiKey === process.env.API_SECRET_KEY
}

/**
 * GET /api/clear-cache - 캐시 초기화
 *
 * Next.js 캐시 및 애플리케이션 캐시를 초기화합니다.
 */
export async function GET(request: NextRequest) {
  try {
    // API Key 검증
    if (!validateApiKey(request)) {
      return NextResponse.json(
        { data: null, message: 'Unauthorized', status: 401 },
        { status: 401 }
      )
    }

    // Next.js 캐시 무효화
    revalidatePath('/api/blog/posts', 'page')
    revalidatePath('/blog', 'page')
    revalidatePath('/', 'layout')

    return NextResponse.json({
      data: null,
      message: 'Cache cleared successfully',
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
