import { NextRequest } from 'next/server'
import { proxyBmtRequest, buildPath } from '../proxy'

export async function GET(req: NextRequest) {
  return proxyBmtRequest('GET', buildPath('/direct-bills', req.nextUrl.search))
}

export async function POST(req: NextRequest) {
  return proxyBmtRequest('POST', '/direct-bills', req)
}
