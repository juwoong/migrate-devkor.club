import { NextRequest, NextResponse } from 'next/server'
import { createFileUploadPresignedUrl } from '@/lib/services'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { filename } = body

    if (!filename || typeof filename !== 'string') {
      return NextResponse.json(
        {
          data: null,
          message: 'filename is required',
          status: 400,
        },
        { status: 400 }
      )
    }

    const presignedUrl = await createFileUploadPresignedUrl(filename)

    return NextResponse.json({
      data: presignedUrl,
      message: 'success',
      status: 200,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json(
      {
        data: null,
        message,
        status: 400,
      },
      { status: 400 }
    )
  }
}
