import { NextRequest, NextResponse } from 'next/server'
import { apiServer } from '@smkc/api-client'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const q = searchParams.get('q') ?? ''
    const pageSize = Number(searchParams.get('pageSize') ?? '50')
    const data = await apiServer.get(`/api/central-establishment-cell/order-register?q=${encodeURIComponent(q)}&pageSize=${pageSize}`)
    return NextResponse.json({ success: true, data }, { status: 200 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load order register.'
    return NextResponse.json({ success: false, message }, { status: 502 })
  }
}
