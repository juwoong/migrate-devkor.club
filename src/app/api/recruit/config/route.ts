import { NextResponse } from 'next/server'
import { getRecruitConfig } from '@/lib/services'

export async function GET() {
  try {
    const config = await getRecruitConfig()

    return NextResponse.json({
      data: config,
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
