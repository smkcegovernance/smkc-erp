import { NextRequest, NextResponse } from 'next/server'
import { apiServer } from '@smkc/api-client'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = await apiServer.post('/api/central-establishment-cell/employee-action/designation-change', body)
    return NextResponse.json({ success: true, message: 'Designation change processed.', data }, { status: 200 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to process designation change.'
    return NextResponse.json({ success: false, message }, { status: 502 })
  }
}
