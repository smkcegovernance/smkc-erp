import { NextRequest } from 'next/server'
import { proxyBmtRequest, buildPath } from '../proxy'

export async function GET(req: NextRequest) {
  return proxyBmtRequest('GET', buildPath('/validate-nasti', req.nextUrl.search))
}
