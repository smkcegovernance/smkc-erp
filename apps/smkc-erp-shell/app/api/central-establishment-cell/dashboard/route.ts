import { NextRequest, NextResponse } from 'next/server'
import { apiServer } from '@smkc/api-client'

export const dynamic = 'force-dynamic'

export async function GET(_req: NextRequest) {
  try {
    const data = await apiServer.get('/api/central-establishment-cell/dashboard')
    return NextResponse.json({ success: true, data }, { status: 200 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load central establishment dashboard.'
    return NextResponse.json({ success: false, message }, { status: 502 })
  }
}
