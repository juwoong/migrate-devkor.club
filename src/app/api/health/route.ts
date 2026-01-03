import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({
    data: new Date().toISOString().substring(0, 10),
    message: 'success',
    status: 200,
  })
}
