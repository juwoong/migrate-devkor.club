import { NextRequest, NextResponse } from 'next/server'
import {
  saveApplication,
  getConfig,
  isApplicationPeriodOpen,
  ApplyData,
} from '@/lib/services/notion'
import { sendSMS, deriveCompleteMessage } from '@/lib/services/sms'
import { sendDiscordNotification } from '@/lib/services/discord'

export async function POST(request: NextRequest) {
  try {
    const body: ApplyData = await request.json()

    // Validate required fields
    if (
      !body.name ||
      !body.email ||
      !body.phone ||
      !body.major ||
      !body.position ||
      !body.studentId ||
      !body.interviewTime ||
      !body.answer
    ) {
      return NextResponse.json(
        {
          data: null,
          message: 'Missing required fields',
          status: 400,
        },
        { status: 400 }
      )
    }

    // Check if application period is open
    const isPeriodOpen = await isApplicationPeriodOpen()
    if (!isPeriodOpen) {
      return NextResponse.json(
        {
          data: null,
          message: '지원 기간이 아닙니다.',
          status: 400,
        },
        { status: 400 }
      )
    }

    // Save to Notion
    const result = await saveApplication(body)

    // Send Discord notification (fire and forget)
    const notionUrl = `https://www.notion.so/devkor-official/${result.id.replace(/-/g, '')}`
    sendDiscordNotification(`${body.position} 지원 ${notionUrl}`).catch(console.error)

    // Send SMS notification (fire and forget)
    const config = await getConfig()
    const message = deriveCompleteMessage(body.position, body.name, config)
    const phoneNumber = body.phone.split('-').join('')
    sendSMS(phoneNumber, message).catch(console.error)

    return NextResponse.json({
      data: true,
      message: 'success',
      status: 200,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error('Application error:', error)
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
