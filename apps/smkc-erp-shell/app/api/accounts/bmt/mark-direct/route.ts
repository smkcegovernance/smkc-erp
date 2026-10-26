import { NextRequest } from 'next/server'
import { proxyBmtRequest } from '../proxy'

export async function POST(req: NextRequest) {
  return proxyBmtRequest('POST', '/mark-direct', req)
}
