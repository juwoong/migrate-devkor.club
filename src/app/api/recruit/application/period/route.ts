import { NextResponse } from 'next/server'
import { isApplicationPeriodOpen } from '@/lib/services'

export async function GET() {
  try {
    const isOpen = await isApplicationPeriodOpen()

    return NextResponse.json({
      data: isOpen,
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
