import { NextRequest, NextResponse } from 'next/server'
import { apiServer } from '@smkc/api-client'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl
    const q = searchParams.get('q') ?? ''
    const pageSize = searchParams.get('pageSize') ?? '50'
    const url = `/api/central-establishment-cell/employee-directory?q=${encodeURIComponent(q)}&pageSize=${encodeURIComponent(pageSize)}`
    const data = await apiServer.get(url)
    return NextResponse.json({ success: true, data }, { status: 200 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load employee directory.'
    return NextResponse.json({ success: false, message }, { status: 502 })
  }
}
