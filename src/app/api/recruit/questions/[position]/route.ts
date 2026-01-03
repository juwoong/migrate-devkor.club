import { NextRequest, NextResponse } from 'next/server'
import { getQuestionsByPosition } from '@/lib/services'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ position: string }> }
) {
  try {
    const { position } = await params

    const questions = await getQuestionsByPosition(position)

    return NextResponse.json({
      data: { questions },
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
